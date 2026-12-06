import { Sector } from "recharts";
import { categoryColors } from "./categoryColors.js";

function CustomShape(props) {
    return (
        <Sector
            {...props}
            fill={categoryColors[props.index % categoryColors.length]}
        />
    );
}

export default CustomShape;
