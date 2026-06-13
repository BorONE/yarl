import { Minus, Plus } from "lucide-react"
import { Input } from "./components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "./components/ui/tooltip"

function pop<T>(arr: T[], i: number) : T[] {
    return [...arr.slice(undefined, i), ...arr.slice(i + 1, undefined)]
}

function replace<T>(arr: T[], i: number, value: T) : T[] {
    return [...arr.slice(undefined, i), value, ...arr.slice(i + 1, undefined)]
}

export default ({ files, setFiles } : { files: string[], setFiles: (files: string[]) => void }) => {
    const defaultNewFile = `new ${files.length}`
    // const defaultNewFile = "new file"

    const appendIO = () => setFiles([...files, defaultNewFile])

    const minus = (i: number) => <>
        <Tooltip>
            <TooltipTrigger className="io-button" onClick={ _ => setFiles(pop(files, i)) } style={{padding: 6}}>
                <Minus/>
            </TooltipTrigger>
            <TooltipContent side="left">
                Remove
            </TooltipContent>
        </Tooltip>
    </>

    const plus = <>
        <Tooltip>
            <TooltipTrigger className="io-button" onClick={appendIO} style={{padding: 6}}>
                <Plus style={{alignSelf: "center"}}/>
            </TooltipTrigger>
            <TooltipContent side="left">
                Add
            </TooltipContent>
        </Tooltip>
    </>

    const validInput = (file: string, i: number) => <Input
        className="hiding-input"
        value={file}
        placeholder={""}
        onClick={() => {}}
        onChange={change => { setFiles(replace(files, i, change.target.value)) }}
    />

    const newInput = <Input
        className="hiding-input"
        value={""}
        placeholder={defaultNewFile}
        onClick={appendIO}
        onChange={() => {}}
    />

    return [...files, defaultNewFile].map(
        (file, i) => <div style={{ display: "flex", marginBottom: 5 }} key={i}>
            {i < files.length ? minus(i) : plus}
            {i < files.length ? validInput(file, i) : newInput}
        </div>
    )
}
