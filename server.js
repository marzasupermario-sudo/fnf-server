const express = require('express');
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const rooms = {};

app.post('/', (req, res) => {
    const { room, player, score, side } = req.body;
    if (!room || !player) return res.json({ error: "Dati mancanti" });

    if (!rooms[room]) rooms[room] = {};

    rooms[room][player] = {
        score: parseInt(score) || 0,
        side: side || "right",
        lastSeen: Date.now()
    };

    let opponentScore = 0;
    for (const id in rooms[room]) {
        if (Date.now() - rooms[room][id].lastSeen > 15000) {
            delete rooms[room][id];
            continue;
        }
        if (id !== player) {
            opponentScore = rooms[room][id].score;
        }
    }

    res.json({ opponentScore });
});

app.get('/', (req, res) => {
    res.send("Server FNF 1v1 attivo!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server avviato sulla porta ${PORT}`));
