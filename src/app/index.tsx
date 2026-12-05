import { Redirect } from "expo-router";
import { useAuth } from "@clerk/expo";
import ClerkAuthScreen from "../components/auth/ClerkAuthScreen";

export default function Index() {
  const { isSignedIn } = useAuth();
  if (isSignedIn) return <Redirect href="/home" />;
  return <ClerkAuthScreen />;
}
