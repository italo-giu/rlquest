import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import type { EpisodeMetricsPoint  } from "../../types/Training";
import type { MetricKey } from "../../training/metricDefinitions";

type MetricChartProps = {
    data: EpisodeMetricsPoint[];
    metric: MetricKey;
    title: string;
    onSelect?: (point: EpisodeMetricsPoint) => void;
};

function MetricChart({
    data,
    metric,
    title,
    onSelect
}: MetricChartProps) {

    const chartData = data.map((point, index) => {

        let value = point[metric] ?? null;

        if (
            value !== null &&
            (
                metric === "rollingSuccessRate" ||
                metric === "maxProgress"
            )
        ) {
            value *= 100;
        }

        return {
            index: index + 1,
            episode: `Episode ${point.episode}`,
            value,
            point
        };
    });

    return (
        <div className="metric-chart">

            <div className="metric-chart-header">
                <h3>{title}</h3>
            </div>

            <div className="metric-chart-content">

                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >
                    <LineChart data={chartData} onClick={(state) => {
                        const selected = state?.activeTooltipIndex;
                        if (typeof selected === "number") onSelect?.(data[selected]);
                    }} style={{ cursor: onSelect ? "pointer" : "default" }}>

                        <CartesianGrid
                            stroke="#262a30"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="index"
                            stroke="#727984"
                            tickLine={false}
                        />

                        <YAxis
                            stroke="#727984"
                            tickLine={false}
                        />

                        <Tooltip content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const episode = payload[0].payload.episode as string;
                            const value = payload[0].value;
                            return <div className="metric-tooltip">
                                <strong>{episode}</strong>
                                <span>{title}: {typeof value === "number" ? value.toFixed(2) : "—"}</span>
                            </div>;
                        }} />

                        <Line
                            dataKey="value"
                            type="monotone"
                            stroke="#e7ff60"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 6 }}
                            isAnimationActive={false}
                        />

                    </LineChart>
                </ResponsiveContainer>

            </div>

        </div>
    );
}

export default MetricChart;
