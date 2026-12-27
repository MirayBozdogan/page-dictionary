// Kart gölge DOM içinde durur; böylece sitelerin kendi stilleri onu bozmaz.
const STYLES = `
  :host {
    all: initial;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 2147483647;
    font-family: system-ui, sans-serif;
  }

  [hidden] {
    display: none !important;
  }

  button {
    border: 0;
    font: inherit;
    cursor: pointer;
  }

  button:focus-visible {
    outline: 2px solid #ffd54a;
    outline-offset: 2px;
  }

  .open {
    position: absolute;
    padding: 4px 8px;
    border-radius: 7px;
    background: #ffd54a;
    color: #111;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.2;
    box-shadow: 0 2px 8px rgb(0 0 0 / 30%);
  }

  .open:hover {
    background: #ffe07a;
  }

  .card {
    position: absolute;
    box-sizing: border-box;
    width: min(360px, calc(100vw - 24px));
    padding: 18px 20px 20px;
    border-radius: 14px;
    background: #161922;
    color: #f4f5f8;
    box-shadow: 0 12px 40px rgb(0 0 0 / 40%);
  }

  .title {
    display: inline-block;
    max-width: calc(100% - 36px);
    padding: 2px 8px;
    border-radius: 4px;
    background: #ffd54a;
    color: #111;
    font-size: 15px;
    font-weight: 500;
    overflow-wrap: anywhere;
  }

  .meaning {
    margin-top: 10px;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.25;
  }

  .text .meaning {
    max-height: 240px;
    margin: 0 28px 0 0;
    overflow-y: auto;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.5;
  }

  .sentence {
    margin-top: 8px;
    color: #c3c8d4;
    font-size: 15px;
    line-height: 1.5;
  }

  .save {
    margin-top: 16px;
    padding: 9px 16px;
    border-radius: 8px;
    background: #f4f5f8;
    color: #161922;
    font-size: 14px;
    font-weight: 500;
  }

  .save:hover {
    background: #fff;
  }

  .save:disabled {
    background: #2c3242;
    color: #d5d9e3;
    cursor: default;
  }

  .close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    padding: 0;
    border-radius: 50%;
    background: transparent;
    color: #c3c8d4;
    font-size: 22px;
    line-height: 1;
  }

  .close:hover {
    background: #2c3242;
    color: #fff;
  }
`;
