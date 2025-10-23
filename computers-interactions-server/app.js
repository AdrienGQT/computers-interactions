const http = require("http");
const express = require("express");
const socketIo = require("socket.io");
const fs = require("fs").promises;

const app = express();
const server = http.createServer(app);

const port = process.env.PORT || 3000;

const messageStagger = 0.053 * 1000;
const messageDelay = 0.5 * 1000;

const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const roles = {
  roleOne: {
    available: true,
    socket: "",
  },
  roleTwo: {
    available: true,
    socket: "",
  },
};

const connectedUsers = [];

app.get("/", (req, res) => {
  res.send("<h1>Hello world</h1>");
});

const checkUsersStatus = () => {
  const roleEntries = Object.values(roles);
  const rolesReady = roleEntries.filter((role) => role.socket).length;
  const allReady = rolesReady === roleEntries.length;

  console.log(
    allReady
      ? "Ready to start timeline"
      : `Waiting for players: ${rolesReady}/${roleEntries.length} roles assigned`
  );

  return allReady;
};

const loadTimeline = async () => {
  try {
    const data = await fs.readFile("./timeline.json", "utf8");
    const timeline = JSON.parse(data);
    console.log("Timeline loaded", timeline);
    startTimeline(timeline);
  } catch (error) {
    console.log("Error loading timeline", error);
  }
};

const startTimeline = (timeline) => {
  console.log("Starting timeline");

  let time = 0;
  let previousEventAnimationTime = 0;
  timeline.forEach((item) => {
    let sockets = [];
    if (item.target === "both") {
      sockets = [roles["roleOne"].socket, roles["roleTwo"].socket];
    } else if (item.target === "roleOne" || item.target === "roleTwo") {
      sockets = [roles[item.target].socket];
    }

    time += previousEventAnimationTime + messageDelay + item.delay;
    setTimeout(() => {
      sockets.forEach((socket) => {
        socket.emit(item.event, item.data);
        console.log(`Emitted ${item.event} at ${time}ms`);
      });
    }, time);

    if (item.event == "message" || item.event == "silence") {
      console.log("it has time");
      previousEventAnimationTime = item.data.message.length * messageStagger;
    } else {
      previousEventAnimationTime = 0;
    }
  });
};

io.on("connection", (socket) => {
  connectedUsers.push(socket);
  console.log("New user connected:", socket.id);

  //   Role selected
  socket.on("roleSelected", (role) => {
    if (!roles[role]) {
      console.warn(`Invalid role "${role}" selected by:`, socket.id);
      socket.emit("roleError", { message: "Invalid role" });
      return;
    }

    if (roles[role].available) {
      console.log("A role was chosen by:", socket.id, "-", role);
      roles[role] = { available: false, socket: socket };

      socket.emit("roleSelected");
      io.emit("roleAssigned", { role, assignedTo: socket.id });

      if (checkUsersStatus()) {
        io.emit("timelineStarting");
        loadTimeline();
      }
    } else {
      console.warn(
        `Role "${role}" has already been chosen by:`,
        roles[role].socket
      );
      socket.emit("roleUnavailable", { role, takenBy: roles[role].socket });
    }
  });

  //   Disconnection
  socket.on("disconnect", () => {
    const index = connectedUsers.indexOf(socket);
    connectedUsers.splice(index, 1);
    console.log("User disconnected", socket.id);

    for (const roleName in roles) {
      if (roles[roleName].socket === socket) {
        roles[roleName] = { available: true, socket: "" };
        console.log(`Role "${roleName}" is now available again`);

        io.emit("roleFreed", { role: roleName });
      }
    }
  });
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
