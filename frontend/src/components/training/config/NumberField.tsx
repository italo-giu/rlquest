type NumberFieldProps = {
    label: string;
    value: number;
    onChange: (value: number) => void;

    min?: number;
    max?: number;
    step?: number;

    hint?: string;
};


function NumberField({
    label,
    value,
    onChange,
    min,
    max,
    step,
    hint
}: NumberFieldProps) {

    return (
        <label className="configuration-field">

            <span className="configuration-field-label">
                {label}
            </span>

            <input
                type="number"
                value={value}
                min={min}
                max={max}
                step={step}
                onChange={(event) => {
                    onChange(
                        Number(event.target.value)
                    );
                }}
            />

            {hint && (
                <span className="configuration-field-hint">
                    {hint}
                </span>
            )}

        </label>
    );
}


export default NumberField;