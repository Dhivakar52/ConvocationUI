import { Provider } from "react-redux";
import "./App.css";
import RootRouter from "./routes/RootRouter";
import store from "./redux/store";

function App() {
  return (
    <Provider store={store}>
      <RootRouter />
    </Provider>
  );
}

export default App;
