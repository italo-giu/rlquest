import type {
    ActivationName,
    NetworkConfiguration
} from "../../types/Run";

import {
    MODEL_ACTIVATIONS
} from "../../types/Model";

import "./NetworkArchitectureEditor.css";

type Props = {
    title: string;
    description: string;
    inputLabel: string;
    outputLabel: string;
    value: NetworkConfiguration;
    onChange: (value: NetworkConfiguration) => void;
};

function NetworkArchitectureEditor({
    title,
    description,
    inputLabel,
    outputLabel,
    value,
    onChange
}: Props) {
    function updateUnits(index: number, units: number) {
        onChange({
            layers: value.layers.map((layer, layerIndex) =>
                layerIndex === index
                    ? {
                        ...layer,
                        units
                    }
                    : layer
            )
        });
    }

    function updateActivation(
        index: number,
        activation: ActivationName
    ) {
        onChange({
            layers: value.layers.map((layer, layerIndex) =>
                layerIndex === index
                    ? {
                        ...layer,
                        activation
                    }
                    : layer
            )
        });
    }

    function addLayer() {
        onChange({
            layers: [
                ...value.layers,
                {
                    units: 64,
                    activation: "relu"
                }
            ]
        });
    }

    function removeLayer(index: number) {
        if (value.layers.length <= 1) {
            return;
        }

        onChange({
            layers: value.layers.filter(
                (_, layerIndex) => layerIndex !== index
            )
        });
    }

    return (
        <section className="network-architecture-editor">
            <div className="network-editor-heading">
                <div>
                    <span className="section-label">
                        NETWORK
                    </span>

                    <h2>{title}</h2>

                    <p>{description}</p>
                </div>
            </div>

            <div className="network-flow">
                <div className="network-endpoint">
                    <span>INPUT</span>
                    <strong>{inputLabel}</strong>
                </div>

                <div className="network-flow-arrow">
                    ↓
                </div>

                {value.layers.map((layer, index) => (
                    <div
                        className="network-layer"
                        key={index}
                    >
                        <div className="network-layer-number">
                            {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="network-layer-fields">
                            <label>
                                <span>Units</span>

                                <input
                                    type="number"
                                    min={1}
                                    step={1}
                                    value={layer.units}
                                    onChange={event =>
                                        updateUnits(
                                            index,
                                            Number(event.target.value)
                                        )
                                    }
                                />
                            </label>

                            <label>
                                <span>Activation</span>

                                <select
                                    value={layer.activation}
                                    onChange={event =>
                                        updateActivation(
                                            index,
                                            event.target.value as ActivationName
                                        )
                                    }
                                >
                                    {MODEL_ACTIVATIONS.map(activation => (
                                        <option
                                            key={activation}
                                            value={activation}
                                        >
                                            {formatActivation(activation)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <button
                            type="button"
                            className="remove-network-layer"
                            disabled={value.layers.length <= 1}
                            onClick={() => removeLayer(index)}
                        >
                            Remove
                        </button>
                    </div>
                ))}

                <button
                    type="button"
                    className="add-network-layer"
                    onClick={addLayer}
                >
                    + Add hidden layer
                </button>

                <div className="network-flow-arrow">
                    ↓
                </div>

                <div className="network-endpoint output">
                    <span>OUTPUT</span>
                    <strong>{outputLabel}</strong>
                </div>
            </div>
        </section>
    );
}

function formatActivation(activation: ActivationName): string {
    switch (activation) {
        case "relu":
            return "ReLU";

        case "tanh":
            return "Tanh";

        case "elu":
            return "ELU";

        case "leaky_relu":
            return "Leaky ReLU";

        case "gelu":
            return "GELU";

        case "silu":
            return "SiLU";
    }
}

export default NetworkArchitectureEditor;