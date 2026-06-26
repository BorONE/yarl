import { useRef, useState } from "react"
import * as client from "./client"
import { Textarea } from "@/components/ui/textarea"
import { Label } from './components/ui/label';
import type { NodeState } from "./gen/internal/graph/config_pb";
import type { Node } from "./JobNode";
import { Tooltip, TooltipContent, TooltipTrigger } from "./components/ui/tooltip";


function AreArtsEqual(a: {[key: string]: string}, b: {[key: string]: string}) {
    return Object.keys(a).length == Object.keys(b).length && Object.keys(a)
        .map(key => key in b && a[key] == b[key])
        .reduce((r, x) => r && x, true)
}

function timeout(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const renderStream = (key: string, value: string) => {
    return <div className="grid w-full gap-3" style={{padding: 5}}>
        <Label htmlFor={key}>{key}</Label>
        <Textarea id={key} readOnly={true} value={value} style={{fontFamily: "monospace"}} wrap="off" />
    </div>
}

const getToday = () => {
    var [m, d, y] = new Date().toLocaleDateString().split('/')
    m = m.length == 1 ? '0' + m : m;
    d = d.length == 1 ? '0' + d : d;
    return `${y}-${m}-${d}`
}

function calcArtsSize(arts: {[key: string]: string}) {
    var size = 0
    for (const key of Object.keys(arts)) {
        size += key.length + arts[key].length
    }
    return size
}

const renderTime = (key: string, value: string) => {
    const datetime = value.split('.')[0]
    const [date, time] = datetime.split(' ')
    const valueToDisplay = date == getToday() ? time : datetime
    return <div style={{color: "#747474"}}>
        {key}: {valueToDisplay}
    </div>
}

export default ({ selectedNode } : { selectedNode: Node }) => {
    const initArts : {[key: string]: string} = {}
    const [arts, setArts] = useState(initArts)

    const [_forceUpdate, setForceUpdate] = useState({})
    const alreadyUpdatingRef = useRef(false)
    const delayForceUpdate = async (value: { delayMs: number; }) => {
        if (alreadyUpdatingRef.current) {
            return
        }
        alreadyUpdatingRef.current = true
        await timeout(value.delayMs)
        setForceUpdate({})
        alreadyUpdatingRef.current = false
    }

    const [lastArtsSize, setLastArtsSize] = useState(0)

    const state : NodeState = selectedNode.data.state

    const update = async () => {
        const msg = await client.node.collectArts({Id: selectedNode.data.id})
        if (!AreArtsEqual(arts, msg.Arts)) {
            setArts(msg.Arts)
            setLastArtsSize(calcArtsSize(msg.Arts))
        }

        if (state.State.case == 'InProgress') {
            delayForceUpdate({ delayMs: 1000 })
        }
    }

    var header = null
    const maxUpdatableSize = 1 * 2**10 * 2**10;
    if (state.State.case == 'InProgress' && lastArtsSize > maxUpdatableSize) {
        header = <div>
            <Tooltip>
                <TooltipTrigger
                    onClick={() => update()}
                    className=
                    // TODO make proper button mimic
                    "border inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 bg-secondary text-secondary-foreground hover:bg-secondary/80 h-9 px-4 py-2 has-[>svg]:px-3"
                    style={{margin: 2}}
                >
                    Update
                </TooltipTrigger>
                <TooltipContent>
                    <p>Autoupdate is disabled since last update was too big</p>
                </TooltipContent>
            </Tooltip>
        </div>
    } else {
        update()
    }

    const content = [
        "started_at" in arts ? renderTime("started", arts.started_at) : undefined,
        "finished_at" in arts ? renderTime("finished", arts.finished_at) : undefined,
        "script" in arts ? renderStream("script", arts.script) : undefined,
        "stdout" in arts ? renderStream("stdout", arts.stdout) : undefined,
        "stderr" in arts ? renderStream("stderr", arts.stderr) : undefined,
    ].filter((el) => typeof el != "undefined")

    return <>
        {header}
        {content.map((item, i) => <div key={i}>{item}</div>)}
    </>
}