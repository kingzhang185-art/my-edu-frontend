import { RouterProvider } from "react-router-dom";
import { createAppRouter } from "./routes";

export default function App() {
  return <RouterProvider router={createAppRouter()} />;
}
