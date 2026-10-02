import { useState } from "react";

import type {
    EnvironmentTrainingModule
} from "../../types/Curriculum";

import NumberField
    from "../training/config/NumberField";

import RewardEditor
    from "../training/config/RewardEditor";

import Td3Editor
    from "../training/config/Td3Editor";


type Props = {

    index: number;

    module:
        EnvironmentTrainingModule;

    onChange: (
        module:
            EnvironmentTrainingModule
    ) => void;

    onRemove: () => void;
};


function EnvironmentTrainingModuleEditor({
    index,
    module,
    onChange,
    onRemove
}: Props) {

    const [expanded, setExpanded] =
        useState(true);


    return (
        <section className="training-module">


            <header className="training-module-header">

                <div className="training-module-number">
                    {String(index + 1).padStart(2, "0")}
                </div>


                <div className="training-module-heading">

                    <span>
                        ENVIRONMENT TRAINING
                    </span>

                    <h2>
                        {module.environment}
                    </h2>

                </div>


                <div className="training-module-actions">

                    <button
                        type="button"
                        onClick={() =>
                            setExpanded(
                                current => !current
                            )
                        }
                    >
                        {expanded
                            ? "Collapse"
                            : "Configure"}
                    </button>


                    <button
                        type="button"
                        onClick={onRemove}
                    >
                        Remove
                    </button>

                </div>

            </header>


            <div className="training-module-summary">

                <Summary
                    label="Max episodes"
                    value={
                        module
                            .completion
                            .maxTrainingEpisodes
                            .toLocaleString()
                    }
                />

                <Summary
                    label="Advance at"
                    value={
                        `${
                            module
                                .completion
                                .successRateThreshold
                            * 100
                        }% success`
                    }
                />

                <Summary
                    label="Learning rate"
                    value={
                        String(
                            module
                                .training
                                .actorLearningRate
                        )
                    }
                />

                <Summary
                    label="Evaluate every"
                    value={
                        `${module.monitoring.evaluationIntervalEpisodes} episodes`
                    }
                />

            </div>


            {expanded && (

                <div className="training-module-body">


                    <ModuleSection
                        title="Environment"
                    >

                        <label className="configuration-field">

                            <span>
                                Environment
                            </span>

                            <select
                                value={
                                    module.environment
                                }
                                onChange={(event) => {

                                    onChange({
                                        ...module,

                                        environment:
                                            event.target.value
                                    });

                                }}
                            >

                                <option value="First Gap">
                                    First Gap
                                </option>

                            </select>

                        </label>

                    </ModuleSection>


                    <ModuleSection
                        title="Reward function"
                    >

                        <RewardEditor
                            value={
                                module.rewards
                            }
                            onChange={(rewards) => {

                                onChange({
                                    ...module,
                                    rewards
                                });

                            }}
                        />

                    </ModuleSection>


                    <ModuleSection
                        title="Training"
                    >

                        <Td3Editor
                            value={
                                module.training
                            }
                            onChange={(training) => {

                                onChange({
                                    ...module,
                                    training
                                });

                            }}
                        />

                    </ModuleSection>


                    <ModuleSection
                        title="Monitoring"
                    >

                        <div className="configuration-field-grid">

                            <NumberField
                                label="Evaluate every"
                                value={
                                    module
                                        .monitoring
                                        .evaluationIntervalEpisodes
                                }
                                min={0}
                                step={1}
                                onChange={(
                                    evaluationIntervalEpisodes
                                ) => {

                                    onChange({
                                        ...module,

                                        monitoring: {
                                            ...module.monitoring,

                                            evaluationIntervalEpisodes
                                        }
                                    });

                                }}
                            />


                            <NumberField
                                label="Evaluation FPS"
                                value={
                                    module
                                        .monitoring
                                        .framesPerSecond
                                }
                                min={1}
                                step={1}
                                onChange={(
                                    framesPerSecond
                                ) => {

                                    onChange({
                                        ...module,

                                        monitoring: {
                                            ...module.monitoring,

                                            framesPerSecond
                                        }
                                    });

                                }}
                            />

                        </div>

                    </ModuleSection>


                    <ModuleSection
                        title="Completion"
                    >

                        <div className="configuration-field-grid">


                            <NumberField
                                label="Required success rate"
                                value={
                                    module
                                        .completion
                                        .successRateThreshold
                                }
                                min={0}
                                max={1}
                                step={0.05}
                                hint={
                                    "0.90 means 90% evaluation success."
                                }
                                onChange={(
                                    successRateThreshold
                                ) => {

                                    onChange({
                                        ...module,

                                        completion: {
                                            ...module.completion,

                                            successRateThreshold
                                        }
                                    });

                                }}
                            />


                            <NumberField
                                label="Evaluation episodes"
                                value={
                                    module
                                        .completion
                                        .evaluationEpisodes
                                }
                                min={1}
                                step={1}
                                onChange={(
                                    evaluationEpisodes
                                ) => {

                                    onChange({
                                        ...module,

                                        completion: {
                                            ...module.completion,

                                            evaluationEpisodes
                                        }
                                    });

                                }}
                            />


                            <NumberField
                                label="Maximum training episodes"
                                value={
                                    module
                                        .completion
                                        .maxTrainingEpisodes
                                }
                                min={1}
                                step={1}
                                onChange={(
                                    maxTrainingEpisodes
                                ) => {

                                    onChange({
                                        ...module,

                                        completion: {
                                            ...module.completion,

                                            maxTrainingEpisodes
                                        }
                                    });

                                }}
                            />

                        </div>

                    </ModuleSection>

                </div>

            )}

        </section>
    );
}


type ModuleSectionProps = {
    title: string;
    children: React.ReactNode;
};


function ModuleSection({
    title,
    children
}: ModuleSectionProps) {

    return (
        <section className="module-configuration-section">

            <h3>
                {title}
            </h3>

            {children}

        </section>
    );
}


function Summary({
    label,
    value
}: {
    label: string;
    value: string;
}) {

    return (
        <div>

            <span>
                {label}
            </span>

            <strong>
                {value}
            </strong>

        </div>
    );
}


export default
EnvironmentTrainingModuleEditor;