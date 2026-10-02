import NumberField from "./NumberField";

import type {
    Td3TrainingConfiguration
} from "../../../types/Run";


type Td3EditorProps = {

    value:
        Td3TrainingConfiguration;

    onChange: (
        value:
            Td3TrainingConfiguration
    ) => void;
};


type NumericTd3Key =
    keyof Td3TrainingConfiguration;

function Td3Editor({
    value,
    onChange
}: Td3EditorProps) {

    function update(
        key: NumericTd3Key,
        nextValue: number
    ) {

        onChange({
            ...value,

            [key]:
                nextValue
        });
    }


    return (
        <>

            <div className="configuration-field-grid">

                <NumberField
                    label="Actor learning rate"
                    value={
                        value.actorLearningRate
                    }
                    min={0}
                    step={0.0001}
                    hint="Learning rate for the policy network."
                    onChange={(newValue) =>
                        update(
                            "actorLearningRate",
                            newValue
                        )
                    }
                />


                <NumberField
                    label="Critic learning rate"
                    value={
                        value.criticLearningRate
                    }
                    min={0}
                    step={0.0001}
                    hint="Learning rate for both Q networks."
                    onChange={(newValue) =>
                        update(
                            "criticLearningRate",
                            newValue
                        )
                    }
                />


                <NumberField
                    label="Batch size"
                    value={
                        value.batchSize
                    }
                    min={1}
                    step={1}
                    hint="Replay transitions used in each update."
                    onChange={(newValue) =>
                        update(
                            "batchSize",
                            newValue
                        )
                    }
                />


                <NumberField
                    label="Exploration noise"
                    value={
                        value.explorationNoise
                    }
                    min={0}
                    step={0.01}
                    hint="Noise added to actions while training."
                    onChange={(newValue) =>
                        update(
                            "explorationNoise",
                            newValue
                        )
                    }
                />

            </div>


            <details className="advanced-settings">

                <summary>
                    Advanced TD3 settings
                </summary>


                <div className="configuration-field-grid">

                    <NumberField
                        label="Gamma"
                        value={value.gamma}
                        min={0}
                        max={1}
                        step={0.01}
                        hint="Discount factor for future rewards."
                        onChange={(newValue) =>
                            update(
                                "gamma",
                                newValue
                            )
                        }
                    />


                    <NumberField
                        label="Tau"
                        value={value.tau}
                        min={0}
                        max={1}
                        step={0.001}
                        hint="Target-network soft update rate."
                        onChange={(newValue) =>
                            update(
                                "tau",
                                newValue
                            )
                        }
                    />


                    <NumberField
                        label="Replay capacity"
                        value={
                            value.replayCapacity
                        }
                        min={1}
                        step={1000}
                        hint="Maximum transitions in replay memory."
                        onChange={(newValue) =>
                            update(
                                "replayCapacity",
                                newValue
                            )
                        }
                    />


                    <NumberField
                        label="Learning starts"
                        value={
                            value.learningStarts
                        }
                        min={0}
                        step={100}
                        hint="Steps collected before learning begins."
                        onChange={(newValue) =>
                            update(
                                "learningStarts",
                                newValue
                            )
                        }
                    />


                    <NumberField
                        label="Target policy noise"
                        value={
                            value.policyNoise
                        }
                        min={0}
                        step={0.01}
                        onChange={(newValue) =>
                            update(
                                "policyNoise",
                                newValue
                            )
                        }
                    />


                    <NumberField
                        label="Noise clip"
                        value={
                            value.noiseClip
                        }
                        min={0}
                        step={0.05}
                        onChange={(newValue) =>
                            update(
                                "noiseClip",
                                newValue
                            )
                        }
                    />


                    <NumberField
                        label="Policy delay"
                        value={
                            value.policyDelay
                        }
                        min={1}
                        step={1}
                        hint="Critic updates per actor update."
                        onChange={(newValue) =>
                            update(
                                "policyDelay",
                                newValue
                            )
                        }
                    />

                </div>

            </details>

        </>
    );
}


export default Td3Editor;