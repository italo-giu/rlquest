import type {
    RewardConfiguration
} from "../../../types/Run";

import NumberField from "./NumberField";


type RewardEditorProps = {

    value: RewardConfiguration;

    onChange: (
        value: RewardConfiguration
    ) => void;
};


type RewardKey =
    keyof RewardConfiguration;


const REWARD_FIELDS: {
    key: RewardKey;
    label: string;
    hint: string;
    step: number;
}[] = [

    {
        key: "progress",
        label: "Progress multiplier",
        hint:
            "Multiplies progress made toward the goal.",
        step: 0.1
    },

    {
        key: "goal",
        label: "Goal reached",
        hint:
            "Reward added when the goal is reached.",
        step: 0.5
    },

    {
        key: "fall",
        label: "Fall",
        hint:
            "Reward applied when the agent falls.",
        step: 0.5
    },

    {
        key: "timeout",
        label: "Timeout",
        hint:
            "Reward applied when the episode times out.",
        step: 0.5
    },

    {
        key: "step",
        label: "Per step",
        hint:
            "Reward applied after every simulation step.",
        step: 0.0001
    }

];


function RewardEditor({
    value,
    onChange
}: RewardEditorProps) {

    function updateReward(
        key: RewardKey,
        rewardValue: number
    ) {

        onChange({
            ...value,

            [key]:
                rewardValue
        });
    }


    return (
        <div className="reward-editor-grid">

            {REWARD_FIELDS.map(
                (field) => (

                    <NumberField
                        key={field.key}
                        label={field.label}
                        value={
                            value[field.key]
                        }
                        step={field.step}
                        hint={field.hint}
                        onChange={(rewardValue) =>
                            updateReward(
                                field.key,
                                rewardValue
                            )
                        }
                    />

                )
            )}

        </div>
    );
}


export default RewardEditor;