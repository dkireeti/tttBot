"use strict";
const GAME_STATUS = 'NOT_STARTED';
//Uses fetch API to make HTTP requests to the backend. This is a simple wrapper around XMLHttpRequest for demonstration purposes.
function fetch(url, options) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(options?.method || 'GET', url);
        for (const header in options?.headers) {
            xhr.setRequestHeader(header, options.headers[header]);
        }
        xhr.onload = () => resolve({ status: xhr.status, json: () => Promise.resolve(JSON.parse(xhr.responseText)) });
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send(options?.body);
    });
}
const Game = (props) => {
    const label = props.game_status === 'NOT_STARTED' ? 'Start Game' : props.game_status === 'COMPLETED' ? 'Play Again' : '';
    if (props.game_status === 'STARTED') {
        return React.createElement(React.Fragment, null);
    }
    //@ts-ignore
    return (React.createElement("button", { className: "w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded", onClick: () => props.onClick() }, label));
};
const Grid = (props) => {
    const { grid, handleCellClick } = props;
    return (React.createElement("div", null,
        React.createElement("div", null,
            React.createElement("div", { className: "grid grid-cols-3 gap-4 mx-25 border border-1 rounded" }, grid.map((row, rowIndex) => (row.map((cell, cellIndex) => (React.createElement("div", { key: `${rowIndex}-${cellIndex}`, className: "w-16 h-16 flex items-center justify-center text-xl font-bold hover:bg-blue-200 cursor-pointer select-none", onClick: () => handleCellClick(rowIndex, cellIndex) },
                React.createElement("div", null,
                    React.createElement("div", { disabled: !!grid[rowIndex][cellIndex][0], className: "w-8 h-8 flex items-center justify-center" }, grid[rowIndex][cellIndex][0])))))))))));
};
// Tailwind CSS styles is loaded from the index.html file, 
// so we can use it in our components
const App = () => {
    const [game_status, setGameStatus] = React.useState(GAME_STATUS);
    //@ts-ignore
    const [showSelectXO, setShowSelectXO] = React.useState(true);
    //@ts-ignore
    const [userXorO, setUserXorO] = React.useState('X');
    const aiXorO = userXorO === 'X' ? 'O' : 'X';
    //@ts-ignore
    const [gameLog, setGameLog] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(false);
    const [hideLog, setHideLog] = React.useState(true);
    // Independent state for each cell in the grid, initialized to empty strings
    //@ts-ignore
    const [r11, setR11] = React.useState('');
    //@ts-ignore
    const [r12, setR12] = React.useState('');
    //@ts-ignore
    const [r13, setR13] = React.useState('');
    //@ts-ignore
    const [r21, setR21] = React.useState('');
    //@ts-ignore
    const [r22, setR22] = React.useState('');
    //@ts-ignore
    const [r23, setR23] = React.useState('');
    //@ts-ignore
    const [r31, setR31] = React.useState('');
    //@ts-ignore
    const [r32, setR32] = React.useState('');
    //@ts-ignore
    const [r33, setR33] = React.useState('');
    const [gridReadOnly, setGridReadOnly] = React.useState(false);
    const [userName, setUserName] = React.useState('');
    const gameGrid = [
        [[r11, setR11], [r12, setR12], [r13, setR13]],
        [[r21, setR21], [r22, setR22], [r23, setR23]],
        [[r31, setR31], [r32, setR32], [r33, setR33]],
    ];
    const appendToGameLog = (log) => {
        setGameLog((_gameLog) => [..._gameLog, log]);
    };
    async function fetchData(grid) {
        try {
            // 1. Wait for the network request to complete and get the response headers
            const response = await fetch('/api/game/move', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ grid, 'game_log': gameLog, user_playing: userXorO, ai_playing: aiXorO }) // Send only the cell values to the backend
            });
            // 2. Check if the HTTP status code is successful (200-299)
            if (response.status > 300) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            // 3. Wait for the body text to be parsed into a JSON object
            const data = await response.json();
            // 4. Use your data
            console.log(data);
            return data;
        }
        catch (error) {
            // 5. Handle network errors or parsing errors
            console.error('Fetch operation failed:', error);
        }
        return null;
    }
    async function callAI(grid) {
        setIsLoading(true);
        // Call the AI API endpoint to get the next move
        const respPayload = await fetchData(grid);
        console.log('Selection from AI', respPayload);
        const { statusCode, data } = respPayload;
        setIsLoading(false);
        if (statusCode === 200 && data.action === 'MOVE') {
            const { row, col } = data.position;
            gameGrid[row][col][1](aiXorO);
            return [row, col];
        }
        return [-1, -1];
    }
    async function handleCellClick(rowIndex, cellIndex) {
        console.log(`Cell clicked: Row ${rowIndex}, Cell ${cellIndex}`, game_status);
        if (gridReadOnly || game_status !== 'STARTED') {
            return;
        }
        // Here you can add logic to update the cell state and check for game status
        if (!!gameGrid[rowIndex][cellIndex][0]) {
            console.log('Cell already occupied');
            return;
        }
        setGridReadOnly(true);
        //Grid State Update
        gameGrid[rowIndex][cellIndex][1](userXorO);
        let currentGrid = getCurrentGrid();
        currentGrid[rowIndex][cellIndex] = userXorO;
        //THis is for user selection
        const gameStatus = getGameStatus(currentGrid);
        if (gameStatus.gameCompleted) {
            appendToGameLog({ message: `${userName || 'User-001'} ${gameStatus.by} by placing ${userXorO} in ${rowIndex}, ${cellIndex}`, type: "USER", action: 'WIN', valueType: 'POSITION', position: { row: rowIndex, col: cellIndex } });
            setGameStatus('COMPLETED');
        }
        else {
            appendToGameLog({ message: `${userName || 'User-001'} placed ${userXorO} in ${rowIndex}, ${cellIndex}`, type: "USER", action: 'MOVE', valueType: 'POSITION', position: { row: rowIndex, col: cellIndex } });
        }
        //Call AI
        const [row, col] = await callAI(currentGrid);
        if (row !== -1 && col !== -1) {
            currentGrid = getCurrentGrid();
            currentGrid[row][col] = aiXorO;
            const gameStatus = getGameStatus(currentGrid);
            if (gameStatus.gameCompleted) {
                appendToGameLog({ message: `AI ${gameStatus.by} by placing ${aiXorO} in ${rowIndex}, ${cellIndex}`, type: 'AI', action: 'WIN', valueType: 'POSITION', position: { row: rowIndex, col: cellIndex } });
                setGameStatus('COMPLETED');
            }
            else {
                appendToGameLog({ message: `AI placed ${aiXorO} in ${rowIndex}, ${cellIndex}`, type: 'AI', action: 'MOVE', valueType: 'POSITION', position: { row: rowIndex, col: cellIndex } });
            }
        }
        setGridReadOnly(false);
    }
    function getCurrentGrid() {
        return [
            [r11, r12, r13],
            [r21, r22, r23],
            [r31, r32, r33],
        ];
    }
    function getGameStatus(grid) {
        let row1 = false;
        let row2 = false;
        let row3 = false;
        let col1 = false;
        let col2 = false;
        let col3 = false;
        let diag1 = false;
        let diag2 = false;
        //Check rows
        row1 = grid[0][0] === grid[0][1] && grid[0][1] === grid[0][2] && grid[0][0] !== '';
        row2 = grid[1][0] === grid[1][1] && grid[1][1] === grid[1][2] && grid[1][0] !== '';
        row3 = grid[2][0] === grid[2][1] && grid[2][1] === grid[2][2] && grid[2][0] !== '';
        col1 = grid[0][0] === grid[1][0] && grid[1][0] === grid[2][0] && grid[0][0] !== '';
        col2 = grid[0][1] === grid[1][1] && grid[1][1] === grid[2][1] && grid[0][1] !== '';
        col3 = grid[0][2] === grid[1][2] && grid[1][2] === grid[2][2] && grid[0][2] !== '';
        diag1 = grid[0][0] === grid[1][1] && grid[1][1] === grid[2][2] && grid[0][0] !== '';
        diag2 = grid[0][2] === grid[1][1] && grid[1][1] === grid[2][0] && grid[0][2] !== '';
        const matchingRow = row1 || row2 || row3 || col1 || col2 || col3 || diag1 || diag2;
        let full = true;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                full = full && !!grid[i][j];
            }
        }
        return {
            gameCompleted: matchingRow || full,
            by: full ? 'DRAW' : matchingRow ? 'WIN' : ''
        };
    }
    ;
    function startGame() {
        //Add gameLog to History
        if (gameLog.length > 0) {
            console.log('Game log before starting new game:', gameLog);
            //Reset the Grid.
            setR11('');
            setR12('');
            setR13('');
            setR21('');
            setR22('');
            setR23('');
            setR31('');
            setR32('');
            setR33('');
        }
        setGameLog([{ message: `${userName || 'user-001'} started the game with ${userXorO}`, type: 'SYSTEM', action: 'START', valueType: 'VALUE', value: userXorO }]);
        setGameStatus('STARTED');
    }
    console.log('Current Game Status:', game_status);
    console.log('GAME LOG:', gameLog);
    return (React.createElement("div", { className: "m-4 p-4 font-sans max-w-md mx-auto bg-white rounded-lg shadow-md border-grey-100" },
        React.createElement("h1", { className: "p-2 text-2xl font-bold text-center" }, "Welcome to the Tic Tac Toe Bot!"),
        React.createElement("h2", { className: "p-2 text-lg font-semibold text-center" }, "Play against the AI!"),
        React.createElement("div", null,
            React.createElement("div", { className: "mt-2 flex flex-row justify-between" },
                React.createElement("div", null,
                    React.createElement("div", { className: "" },
                        React.createElement("label", { className: "block text-gray-700 text-sm font-bold mb-2", htmlFor: "xOrO" },
                            "Choose your symbol:",
                            userXorO)),
                    React.createElement("div", null,
                        React.createElement("div", { className: "flex items-center space-x-4" },
                            React.createElement("label", { className: "inline-flex items-center" },
                                React.createElement("input", { type: "radio", className: "form-radio", name: "xOrO", value: "X", readOnly: game_status !== 'NOT_STARTED', checked: userXorO === 'X', onChange: () => setUserXorO('X'), disabled: game_status !== 'NOT_STARTED' }),
                                React.createElement("span", { className: "ml-2" }, "X")),
                            React.createElement("label", { className: "inline-flex items-center" },
                                React.createElement("input", { type: "radio", className: "form-radio", name: "xOrO", value: "O", readOnly: game_status !== 'NOT_STARTED', checked: userXorO === 'O', onChange: () => setUserXorO('O'), disabled: game_status !== 'NOT_STARTED' }),
                                React.createElement("span", { className: "ml-2" }, "O"))))),
                React.createElement("div", null,
                    React.createElement("div", { className: "" },
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-gray-700 text-sm font-bold mb-2 truncate", htmlFor: "username" }, "Enter Your Name:"),
                            React.createElement("div", { className: "flex items-center space-x-4 border border-gray-300 rounded" },
                                React.createElement("input", { type: "text", id: "username", className: "form-input", value: userName, onChange: (e) => setUserName(e.target.value), placeholder: "Your Name or user-001", disabled: game_status !== 'NOT_STARTED' })))))),
            React.createElement("div", { className: "mt-2" },
                React.createElement(Game, { setGameStatus: setGameStatus, game_status: game_status, onClick: startGame })),
            React.createElement("div", { className: "h-4 flex items-center justify-center" }, 
            //A Sppiner when loading
            isLoading && React.createElement("div", { className: "dots_loader" })),
            React.createElement("div", { className: "mt-2" }, (game_status === 'STARTED' || game_status === 'COMPLETED')
                && (React.createElement("div", null,
                    React.createElement(Grid, { grid: gameGrid, handleCellClick: handleCellClick, userXO: userXorO, appendToGameLog: appendToGameLog, userName: userName || 'user-001' })))),
            React.createElement("div", { className: "mt-2" },
                React.createElement("div", { className: "mt-4 flex items-center space-x-2 flex flex-row p-2" },
                    React.createElement("label", { className: "block text-gray-700 text-sm font-bold", htmlFor: "gameLog" },
                        "Game Log:(",
                        game_status !== 'NOT_STARTED' && gameLog.length || 0,
                        ")"),
                    React.createElement("div", { onClick: () => setHideLog(!hideLog) }, hideLog ? '⬆️' : '⬇️')),
                !hideLog && (React.createElement("div", { className: "bg-gray-100 p-2 rounded" }, gameLog.map((log, index) => (React.createElement("p", { key: index, className: `text-sm ${log.type === 'USER' ? 'text-blue-500' : log.type === 'AI' ? 'text-red-500' : 'text-gray-500'}` },
                    log.type === 'USER' && '👤 ',
                    log.type === 'AI' && '🤖 ',
                    log.message)))))))));
};
// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));
