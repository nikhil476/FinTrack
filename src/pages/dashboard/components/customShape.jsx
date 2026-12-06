import { Sector } from "recharts";

import { categoryColors } from "../presentation.js";

export default function CustomShape(props) {
    return <Sector {...props} fill={categoryColors[props.index % categoryColors.length]} />;
}
