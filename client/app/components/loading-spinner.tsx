import { ClipLoader } from "react-spinners";



export const LoadingSpinner = () => {
    return (
        <div className="h-100 w-screen flex items-center justify-center">
            <ClipLoader color="black" />

        </div>
    )
}