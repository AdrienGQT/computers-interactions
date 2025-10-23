import { io } from "socket.io-client";
import Manager from "./Manager";

let instance;

export default class ServerManager {
  constructor() {
    if (instance) {
      return instance;
    }
    instance = this;

    console.log("ServerManager initialized");

    this.manager = new Manager

    const serverURL =
      "https://computers-interactions-server-production.up.railway.app/";
    // const serverURL = "http://localhost:3000/";

    this.socket = io(serverURL);

    this.socket.on("connect", () => {
      console.log("Connected! Socket ID:", this.socket.id);
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from server");
    });

    this.socket.on("roleAssigned", ({ role, assignedTo }) => {
      console.log("A role has been assigned:", role, assignedTo, this.socket.id);
      if(assignedTo === this.socket.id){
        this.manager.handleRoleAttribution(role);
      }
      this.manager.maskButton(role);
    });

    // this.socket.on("timelineStarting", () => {
    //   this.manager.handleTimelineStart();
    // });

    this.socket.on("message", (data) => {
      this.manager.handleMessageReception(data);
    });

    this.socket.on("silence", (data) => {
      this.manager.handleSilenceReception(data)
    })

    this.socket.on('tank-update', (data) => {
      this.manager.handleTankUpdate(data)
    })  

    this.socket.on('playFX', (data) => {
      this.manager.handlePlayFX(data)
    })

    this.socket.on("roleSelected", () => {
      console.log("I choosed my role");
      this.manager.maskButton("roleOne");
      this.manager.maskButton("roleTwo");
    });

    this.socket.on('toggleSplashscreen', () => {
      this.manager.handleToggleSpashscreen()
    })
  }

  selectRole = (role) => {
    console.log(role);
    if (role === "roleOne") {
      this.socket.emit("roleSelected", role);
    } else if (role === "roleTwo") {
      this.socket.emit("roleSelected", role);
    }
  };
}
