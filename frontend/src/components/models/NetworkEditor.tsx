import type {
    ActivationName,
    DenseLayerConfiguration,
    NetworkConfiguration
} from "../../types/Run";


const ACTIVATIONS: {
    value: ActivationName;
    label: string;
}[] = [
    {
        value: "relu",
        label: "ReLU"
    },
    {
        value: "tanh",
        label: "Tanh"
    },
    {
        value: "elu",
        label: "ELU"
    },
    {
        value: "leaky_relu",
        label: "Leaky ReLU"
    },
    {
        value: "gelu",
        label: "GELU"
    },
    {
        value: "silu",
        label: "SiLU"
    }
];


type NetworkEditorProps = {

    title: string;

    description: string;

    inputLabel: string;

    outputLabel: string;

    value: NetworkConfiguration;

    onChange: (
        value: NetworkConfiguration
    ) => void;
};


function NetworkEditor({
    title,
    description,
    inputLabel,
    outputLabel,
    value,
    onChange
}: NetworkEditorProps) {

    function updateLayer(
        index: number,
        patch:
            Partial<DenseLayerConfiguration>
    ) {

        onChange({
            layers: value.layers.map(
                (layer, layerIndex) =>

                    layerIndex === index
                        ? {
                            ...layer,
                            ...patch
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


    function removeLayer(
        index: number
    ) {

        // Python currently requires at least
        // one hidden layer.
        if (value.layers.length === 1) {
            return;
        }

        onChange({
            layers:
                value.layers.filter(
                    (_, layerIndex) =>
                        layerIndex !== index
                )
        });
    }


    return (
        <section className="network-editor">

            <div className="network-editor-heading">

                <div>
                    <h3>
                        {title}
                    </h3>

                    <p>
                        {description}
                    </p>
                </div>

            </div>


            <div className="network-boundary">
                <span>
                    Input
                </span>

                <strong>
                    {inputLabel}
                </strong>
            </div>


            <div className="network-layer-list">

                {value.layers.map(
                    (layer, index) => (

                        <div
                            className="network-layer-card"
                            key={index}
                        >

                            <div className="network-layer-title">

                                <strong>
                                    Hidden layer {index + 1}
                                </strong>

                                <button
                                    type="button"
                                    disabled={
                                        value.layers.length === 1
                                    }
                                    onClick={() =>
                                        removeLayer(index)
                                    }
                                >
                                    Remove
                                </button>

                            </div>


                            <label>

                                <span>
                                    Neurons
                                </span>

                                <input
                                    type="number"
                                    min={1}
                                    step={1}
                                    value={layer.units}
                                    onChange={(event) => {

                                        updateLayer(
                                            index,
                                            {
                                                units:
                                                    Number(
                                                        event
                                                            .target
                                                            .value
                                                    )
                                            }
                                        );

                                    }}
                                />

                            </label>


                            <label>

                                <span>
                                    Activation
                                </span>

                                <select
                                    value={
                                        layer.activation
                                    }
                                    onChange={(event) => {
                                        const activation = event.target.value as ActivationName;

                                        updateLayer(
                                            index,
                                            {
                                                activation
                                            }
                                        );
                                    }}
                                >

                                    {ACTIVATIONS.map(
                                        (activation) => (

                                            <option
                                                key={
                                                    activation.value
                                                }
                                                value={
                                                    activation.value
                                                }
                                            >
                                                {
                                                    activation.label
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                            </label>

                        </div>

                    )
                )}

            </div>


            <button
                type="button"
                className="add-layer-button"
                onClick={addLayer}
            >
                + Add hidden layer
            </button>


            <div className="network-boundary network-output">

                <span>
                    Output
                </span>

                <strong>
                    {outputLabel}
                </strong>

                <small>
                    Controlled by TD3
                </small>

            </div>

        </section>
    );
}


export default NetworkEditor;