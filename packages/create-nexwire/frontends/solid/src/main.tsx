import "@/plugins/axios";
import "bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./assets/scss/custom.scss";

import { render } from "@solidjs/web";
import App from "./App";

render(() => <App />, document.getElementById("app")!);
