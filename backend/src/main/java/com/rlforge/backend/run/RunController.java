package com.rlforge.backend.run;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/runs")
public class RunController {

    @PostMapping
    public StartRunResponse startRun(
            @Valid @RequestBody StartRunRequest request
    ) {

        return new StartRunResponse(1, "RUNNING"); //Fake data for now

    }
}