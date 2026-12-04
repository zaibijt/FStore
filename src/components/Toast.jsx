export default function Toast({ msg }) { return <div id="toast" className={msg ? 's' : ''}>{msg}</div> }
