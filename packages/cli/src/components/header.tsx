export function Header() {
    return (
        <box alignItems="center" justifyContent="center">
            <box flexDirection="row" justifyContent="center"
                gap={1} alignItems="center">
                <ascii-font font="tiny" text="Free" color="gray" />
                <ascii-font font="tiny" text="Code" />
            </box>
        </box>
    );
}