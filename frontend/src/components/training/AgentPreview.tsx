type AgentPreviewProps = {
    episode: number;
};

function AgentPreview({
    episode
}: AgentPreviewProps) {

    const progress =
        10 + ((episode % 20) / 20) * 70;

    return (
        <div className="agent-preview">

            <div className="preview-header">
                <div>
                    <span>LIVE EVALUATION</span>
                    <strong>
                        Episode {episode}
                    </strong>
                </div>

                <span className="evaluation-badge">
                    No exploration
                </span>
            </div>


            <div className="platformer-view">

                <div
                    className="agent"
                    style={{
                        left: `${progress}%`
                    }}
                />

                <div className="goal">
                    ★
                </div>

                <div className="platform platform-one" />

                <div className="platform platform-two" />

                <div className="platform platform-three" />

            </div>

        </div>
    );
}

export default AgentPreview;