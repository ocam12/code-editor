import { getAllElements, getElement, output, preview, STORAGE_KEY, tabOrder } from "./utils.js";

const escapeHTML = s => 
    String(s).replace(/[&<>"]/g, c => ({
        '&': "&amp;",
        '<': "&lt;",
        '>': "&gt;",
        '"': "&quot;",
    }[c]
    ));

const outputLog = (msg, type="info") => {
    const colour = type === "error" ? 'var(--error)' : type === "warning" ? 'var(--warning)' : 'var(--primary-txt)';

    const timestamp = new Date().toLocaleTimeString();

    const newLine = document.createElement('div');
    newLine.style.color = colour;
    newLine.innerHTML = `<span style="color: ${colour}">[${timestamp}]</span> ${escapeHTML(msg)}`;
    output.appendChild(newLine);
    output.scrollTop = output.scrollHeight;
}

const clearOutputLog = () => {
    console.log('clear"');
    output.innerHTML = "";
}

const makeEditor = (id, mode) => {
    const ed = ace.edit(id, {
        theme: "ace/theme/dracula",
        mode, tabSize: 2, useSoftTabs: true, showPrintMargin: false, wrap: true
    });

    ed.session.setUseWrapMode(true);

    ed.commands.addCommand({        //add run command to editor
        name: "run",
        bindKey: {
            win: 'Ctrl-Enter',
            mac: 'Command-Enter'
        },
        exec(){runWeb(false);}
    });

    ed.commands.addCommand({        //add save command to editor
        name: "save",
        bindKey: {
            win: 'Ctrl-S',
            mac: 'Command-S'
        },
        exec(){saveProject();}
    });

    return ed;
}

//make all 3 editors
const ed_html = makeEditor("editorHTML", "ace/mode/html")
const ed_css = makeEditor("editorCSS", "ace/mode/css")
const ed_js = makeEditor("editorJS", "ace/mode/javascript")

//create object of all 3 editors
const editors = {
    html: ed_html,
    css: ed_css,
    js: ed_js
}

const wraps = Object.fromEntries(getAllElements('.editor-container').map(w => [w.dataset.pane, w]));

const showPane = (name) => {
    tabOrder.forEach(tab => {
        if (wraps[tab]) {
            wraps[tab].hidden = (tab !== name);
        }
    });

    getAllElements('.tab').forEach(tab => {
        const on = tab.dataset.pane === name;
        tab.classList.toggle('active', on);
        tab.setAttribute('aria-selected', on);
        tab.tabIndex = on ? 0 : -1;
    });

    requestAnimationFrame(() => {
        const ed = editors[name];
        if (ed && ed.resize){
            ed.resize(true);
            ed.focus();
        }
    });
}

const buildwebSrcdoc = () => {
    const html = ed_html.getValue();
    const css = ed_css.getValue();
    const js = ed_js.getValue();

    return `
    <!DOCTYPE html>
    <html lang="en" dir="ltr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">

            <style>${css}</style>
        </head>
        <body>
            ${html}

            <script>
                try{
                    ${js}
                } catch (e) {
                    console.error(e);
                }
            <\/script>
        </body>
    </html>
    `;
}

const runWeb = () => {
    preview.srcdoc = buildwebSrcdoc();
    outputLog("Code Run");
}

const initialiseButtons = () => {
    getElement('#runWeb')?.addEventListener('click', () => runWeb(false));
    getElement('#openPreview')?.addEventListener('click', () => {
        const src = buildwebSrcdoc();

        const w = window.open('about:blank');

        w.document.open();
        w.document.write(src);
        w.document.close();
    });

    getElement("#clearLog")?.addEventListener('click', clearOutputLog);

    getElement('#tabsList')?.addEventListener('click', (e) => {
        const btn = e.target.closest('.tab');
        if (!btn){return;}

        showPane(btn.dataset.pane);
    });

    getElement("#saveBtn")?.addEventListener('click', saveProject);
    getElement("#loadBtn")?.addEventListener('click', loadProject);
}

const createProjectJSON = () => {
    return {
        version: 1,
        kind: 'web-only',
        assignment: getElement('#assignment')?.value || "",
        html: ed_html.getValue(),
        css: ed_css.getValue(),
        js: ed_js.getValue()
    }
}

const saveProject = () => {
    try {
        const data = JSON.stringify(createProjectJSON(), null, 2);
        localStorage.setItem(STORAGE_KEY, data);
        outputLog('Saved files to local storage', 'info');
    } catch (e) {
        outputLog('Unable to save project: ' + e, 'error');
    }
}

const loadProject = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        const obj = JSON.parse(data);

        if (getElement('#assignment')){getElement('#assignment').value = obj.assignment}

        ed_html.setValue(obj.html || '', -1);
        ed_css.setValue(obj.css || '', -1);
        ed_js.setValue(obj.js || '', -1);

        console.log(ed_html.getValue());

        outputLog('Loaded save file', 'warning');
    } catch (e) {
        outputLog('Unable to load project: ' + e, 'error');
    }
}

initialiseButtons();