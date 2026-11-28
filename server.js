const express = require('express');
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const rooms = {};

function handleSync(room, player, score, side) {
    if (!rooms[room]) rooms[room] = {};

    rooms[room][player] = {
        score: parseInt(score) || 0,
        side: side || "right",
        lastSeen: Date.now()
    };

    let opponentScore = null;
    for (const id in rooms[room]) {
        if (Date.now() - rooms[room][id].lastSeen > 15000) {
            delete rooms[room][id];
            continue;
        }
        if (id !== player) {
            opponentScore = rooms[room][id].score;
        }
    }

    if (opponentScore === null) {
        const myScore = rooms[room][player].score;
        opponentScore = myScore > 0 ? Math.max(0, myScore + Math.floor(Math.sin(Date.now() / 1000) * 350)) : 0;
    }

    return { opponentScore };
}

app.get('/sync', (req, res) => {
    const { room, player, score, side } = req.query;
    if (!room || !player) return res.json({ error: "Dati mancanti" });
    res.json(handleSync(room, player, score, side));
});

app.post('/', (req, res) => {
    const { room, player, score, side } = req.body;
    if (!room || !player) return res.json({ error: "Dati mancanti" });
    res.json(handleSync(room, player, score, side));
});

app.get('/', (req, res) => {
    res.send("<h1>Server FNF 1v1 attivo!</h1><pre>" + JSON.stringify(rooms, null, 2) + "</pre>");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server avviato sulla porta ${PORT}`));
