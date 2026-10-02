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
};

function MetricChart({
    data,
    metric,
    title
}: MetricChartProps) {

    const chartData = data.map((point) => {

        let value = point[metric];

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
            episode: point.episode,
            value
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
                    <LineChart data={chartData}>

                        <CartesianGrid
                            stroke="#262a30"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="episode"
                            stroke="#727984"
                            tickLine={false}
                        />

                        <YAxis
                            stroke="#727984"
                            tickLine={false}
                        />

                        <Tooltip />

                        <Line
                            dataKey="value"
                            type="monotone"
                            stroke="#e7ff60"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                        />

                    </LineChart>
                </ResponsiveContainer>

            </div>

        </div>
    );
}

export default MetricChart;