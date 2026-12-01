package com.rlquest.backend.training;

import com.rlquest.backend.checkpoint.CheckpointStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.zip.GZIPInputStream;

@RestController
@RequestMapping("/api/runs/{runId}/episodes")
public class EpisodeReplayController {
    private final CheckpointStorageService storage;
    private final ObjectMapper mapper;

    public EpisodeReplayController(CheckpointStorageService storage, ObjectMapper mapper) {
        this.storage = storage;
        this.mapper = mapper;
    }

    @GetMapping
    public List<JsonNode> list(@PathVariable long runId) {
        Path directory = episodeDirectory(runId);
        if (!Files.isDirectory(directory)) {
            return List.of();
        }
        try (var files = Files.list(directory)) {
            return files.filter(path -> path.getFileName().toString().endsWith(".meta.json"))
                    .map(this::readMetadata)
                    .filter(node -> node.path("runId").asLong() == runId)
                    .sorted(Comparator.comparingInt((JsonNode node) -> node.path("stageIndex").asInt())
                            .thenComparingInt(node -> node.path("episode").asInt()))
                    .toList();
        } catch (IOException exception) {
            throw new IllegalStateException("Could not list episode replays", exception);
        }
    }

    @GetMapping("/{stageIndex}/{episode}")
    public JsonNode get(@PathVariable long runId, @PathVariable int stageIndex,
                        @PathVariable int episode) {
        if (stageIndex < 1 || episode < 1) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        Path trace = episodeDirectory(runId)
                .resolve("stage-" + stageIndex + "-episode-" + episode + ".json.gz");
        Path metadata = episodeDirectory(runId)
                .resolve("stage-" + stageIndex + "-episode-" + episode + ".meta.json");
        if (!Files.isRegularFile(trace) || !Files.isRegularFile(metadata)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Episode replay is unavailable");
        }
        JsonNode event = readMetadata(metadata);
        if (event.path("runId").asLong() != runId
                || event.path("stageIndex").asInt() != stageIndex
                || event.path("episode").asInt() != episode) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Episode belongs to another run or stage");
        }
        try (var input = new GZIPInputStream(Files.newInputStream(trace))) {
            // Metadata is published after the trace has been fully written.
            return mapper.readTree(input);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read episode replay", exception);
        }
    }

    public record LocationMatch(JsonNode episode, int step, double distance) { }

    @GetMapping("/search")
    public List<LocationMatch> search(@PathVariable long runId, @RequestParam int stageIndex, @RequestParam double x,
                                      @RequestParam double y, @RequestParam(defaultValue = "1") double radius) {
        if (stageIndex < 1 || !Double.isFinite(x) || !Double.isFinite(y) || !Double.isFinite(radius)
                || radius <= 0 || radius > 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid location or radius");
        }
        return list(runId).stream()
                .filter(episode -> episode.path("stageIndex").asInt() == stageIndex)
                .filter(episode -> couldVisit(episode, x, y, radius))
                .map(episode -> closestVisit(runId, episode, x, y, radius))
                .filter(match -> match != null)
                .sorted(Comparator.comparingDouble(LocationMatch::distance))
                .toList();
    }

    private boolean couldVisit(JsonNode episode, double x, double y, double radius) {
        JsonNode cells = episode.path("visitedCells");
        if (!cells.isArray()) return true; // Older traces may not have a spatial summary.
        for (JsonNode cell : cells) {
            if (Math.abs(cell.get(0).asInt() - x) <= radius + 1
                    && Math.abs(cell.get(1).asInt() - y) <= radius + 1) return true;
        }
        return false;
    }

    private LocationMatch closestVisit(long runId, JsonNode episode,
                                       double x, double y, double radius) {
        JsonNode trace = get(runId, episode.path("stageIndex").asInt(), episode.path("episode").asInt());
        double closest = Double.POSITIVE_INFINITY;
        int step = 0;
        for (JsonNode frame : trace.path("frames")) {
            double distance = Math.hypot(frame.path("agentX").asDouble() - x,
                                         frame.path("agentY").asDouble() - y);
            if (distance < closest) {
                closest = distance;
                step = frame.path("step").asInt();
            }
        }
        return closest <= radius ? new LocationMatch(episode, step, closest) : null;
    }

    private Path episodeDirectory(long runId) {
        if (runId < 1) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return storage.getRunDirectory(runId).resolve("episodes");
    }

    private JsonNode readMetadata(Path path) {
        try {
            return mapper.readTree(Files.readString(path));
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read episode metadata", exception);
        }
    }
}
