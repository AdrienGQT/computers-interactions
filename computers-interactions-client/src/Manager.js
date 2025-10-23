import { gsap } from "gsap";

import AudioManager from "./AudioManager";
import Message from "./Message";
import ServerManager from "./ServerManager";
import Silence from "./Silence";

let instance = null;

export default class Manager {
  constructor() {
    if (instance) {
      return instance;
    }
    instance = this;

    console.log("Manager initialized");

    this.splashScreenIsOn = false;

    this.myRole = "";

    this.serverManager = new ServerManager();

    this.init();
  }

  init = () => {
    this.cacheDOM();
    this.addButtonsListeners();
  };

  cacheDOM = () => {
    this.splashScreen = document.querySelector(".splashScreen");
    this.buttonRoleOne = document.querySelector("#buttonRoleOne");
    this.buttonRoleTwo = document.querySelector("#buttonRoleTwo");
    this.audioButton = document.querySelector("#audioButton");
    this.headerProgramName = document.querySelector("#headerProgramName");
    this.headerId = document.querySelector("#headerId");
    this.headerStatus = document.querySelector("#headerStatus");
    this.logsZoneTitle = document.querySelector("#logsZoneTitle");
    this.chat = document.querySelector("#chat");
    this.experience = document.querySelector(".experience");
    this.dataColumn1 = document.querySelector(".right-col-1");
    this.dataColumn2 = document.querySelector(".right-col-2");
    this.tanks = [];
    for (let i = 1; i < 7; i++) {
      const tank = document.querySelector(`#tank-${i}`);
      this.tanks.push(tank);
    }
  };

  addButtonsListeners = () => {
    this.buttonRoleOne.addEventListener("click", () => {
      this.serverManager.selectRole("roleOne");
    });
    this.buttonRoleTwo.addEventListener("click", () => {
      this.serverManager.selectRole("roleTwo");
    });
  };

  handleRoleAttribution = (role) => {
    this.myRole = role;
    let rootNote = "";
    let instrument = 0;
    if (this.myRole === "roleOne") {
      rootNote = "G";
      instrument = 1;
    } else if (this.myRole === "roleTwo") {
      rootNote = "A";
      instrument = 3;
    }
    this.audioManager = new AudioManager(rootNote, instrument);
  };

  displayExperience = () => {
    if (this.myRole === "roleOne") {
      this.headerProgramName.innerText = "WHITESAIL";
      this.headerId.innerText = "03.657.831.25";
      this.logsZoneTitle.innerText = "DEUCALION LOGS FOR WHITESAIL:";
      this.dataColumn2.style.display = "none";
    } else if (this.myRole === "roleTwo") {
      this.headerProgramName.innerText = "YELTEA";
      this.headerId.innerText = "03.657.343.25";
      this.logsZoneTitle.innerText = "DEUCALION LOGS FOR YELTEA:";
      this.dataColumn1.style.display = "none";
    } else {
      console.error("Role value is not correct:", this.myRole);
    }
    gsap.fromTo(
      this.experience,
      {
        opacity: 0,
      },
      {
        opacity: 1,
        duration: 1,
        snap: {
          opacity: 0.1,
        },
        ease: "none",
        onStart: () => {
          this.experience.style.display = "flex";
        },
      }
    );
  };

  handleTankUpdate = (data) => {
    const targetTank = this.tanks[data.tank - 1];
    const targetBlocFill = targetTank.querySelector(`.tank-${data.bloc}-fill`);
    const targetTextStatus = targetTank.querySelector(".tank-status");
    targetTextStatus.classList.remove("text-empty");
    targetTextStatus.classList.remove("text-full");
    targetTextStatus.innerText = "";
    gsap.to(targetBlocFill, {
      width: `${data.level}%`,
      duration: 0.7,
      ease: "none",
       ease: "steps(10)",
      onComplete: () => {
        targetTextStatus.innerText = data.status;
        targetTextStatus.classList.add(data.statusStyle);
      },
    });
    if (data.status === "ERROR" && targetTextStatus.innerText !== "ERROR") {
      gsap.to(targetTextStatus, {
        opacity: 0,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "steps(1)",
      });
    }
  };

  handlePlayFX = (data) => {
    if (data.name) {
      this.audioManager.playFX(data.name);
    } else {
      console.error("Sound name is not correct", data.name);
    }
  };

  handleToggleSpashscreen = () => {
    if (!this.splashScreenIsOn) {
      gsap.fromTo(
        this.splashScreen,
        {
          opacity: 0,
        },
        {
          opacity: 1,
          duration: 1,
          snap: {
            opacity: 0.1,
          },
          ease: "none",
          onStart: () => {
            this.splashScreen.style.display = "flex";
            this.splashScreenIsOn = true;
          },
        }
      );
    } else {
      gsap.to(this.splashScreen, {
        opacity: 0,
        duration: 1,
        snap: {
          opacity: 0.1,
        },
        ease: "none",
        onComplete: () => {
          this.splashScreen.style.display = "none";
          this.splashScreenIsOn = false;
          this.displayExperience();
        },
      });
    }
  };

  maskButton = (role) => {
    if (role === "roleOne") {
      this.buttonRoleOne.style.display = "none";
    } else if (role === "roleTwo") {
      this.buttonRoleTwo.style.display = "none";
    }
  };

  handleMessageReception = (data) => {
    new Message(data);
  };

  handleSilenceReception = (data) => {
    new Silence(data);
  };
}
