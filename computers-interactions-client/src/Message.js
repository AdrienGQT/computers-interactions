import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

import AudioManager from "./AudioManager.js";
import Manager from "./Manager.js";
import textToBinary from "./Utils/textToBinary.js";
import getCurrentTime from "./Utils/getCurrentTime";

gsap.registerPlugin(SplitText);

export default class Message {
  constructor(data) {
    this.manager = new Manager();

    console.log("Message initialized");

    this.data = data;
    this.binary = textToBinary(this.data.message);

    const audioManager = new AudioManager();

    audioManager.playSound(this.binary, 41, 0);

    let messageHTML = document.createElement("div");
    messageHTML.classList.add('message')
    // messageHTML.classList.add(this.data.style);


    if (this.data.prefix) {
      let prefixHTML = document.createElement("span");
      prefixHTML.classList.add("text");
      prefixHTML.classList.add(`text-${this.data.style}`);
      prefixHTML.classList.add("message-prefix")
      prefixHTML.innerText = `[${this.data.prefix}]`;
      messageHTML.appendChild(prefixHTML);
    }

    let textHTML = document.createElement("span");
    textHTML.classList.add("text");
    textHTML.classList.add(`text-${this.data.style}`);
    textHTML.classList.add("message-content");
    textHTML.innerText = this.data.message;
    messageHTML.appendChild(textHTML);

    this.split = SplitText.create(textHTML, { type: "words, chars" });

    gsap.from(this.split.chars, {
      delay: 0.5,
      duration: 0.001,
      opacity: 0,
      stagger: 0.053,
    });

    console.log(getCurrentTime());

    this.manager.chat.appendChild(messageHTML);
  }
}
