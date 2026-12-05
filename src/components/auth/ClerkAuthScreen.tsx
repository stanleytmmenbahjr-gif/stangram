import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useAuth, useClerk, useSignIn, useSignUp, useUser } from "@clerk/expo";
import { useSSO } from "@clerk/expo/experimental";
import { SafeAreaView } from "react-native-safe-area-context";

const BLUE = "#0759f5";
const NAVY = "#111b49";

type AuthStep =
  | "form"
  | "signup-code"
  | "signin-code"
  | "forgot-email"
  | "forgot-code"
  | "forgot-password";

function Brand() {
  return (
    <View style={styles.brand}>
      <Image
        source={require("../../../assets/images/stangram-mark.png")}
        style={styles.markImage}
        resizeMode="contain"
        accessible={false}
      />
      <Text style={styles.brandName}>Stangram</Text>
    </View>
  );
}

function Field({
  icon,
  placeholder,
  value,
  onChangeText,
  secure,
  keyboardType,
  autoCapitalize = "none",
}: {
  icon: "user" | "lock";
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  secure?: boolean;
  keyboardType?: "default" | "email-address" | "number-pad";
  autoCapitalize?: "none" | "sentences";
}) {
  const [hidden, setHidden] = useState(Boolean(secure));
  return (
    <View style={styles.field}>
      <View style={styles.fieldIcon}>
        {icon === "user" ? (
          <>
            <View style={styles.userHead} />
            <View style={styles.userBody} />
          </>
        ) : (
          <>
            <View style={styles.lockShackle} />
            <View style={styles.lockBody} />
          </>
        )}
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#7083b2"
        secureTextEntry={secure && hidden}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        keyboardType={keyboardType}
        style={styles.input}
      />
      {secure ? (
        <Pressable
          onPress={() => setHidden(!hidden)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Show password" : "Hide password"}
        >
          <View style={styles.eyeIcon}>
            <View style={styles.eyeOutline} />
            <View style={styles.eyePupil} />
            {hidden ? <View style={styles.eyeSlash} /> : null}
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

function SocialButton({
  apple = false,
  onPress,
  disabled,
}: {
  apple?: boolean;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      style={[styles.socialButton, disabled && styles.disabled]}
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
    >
      <Image
        source={
          apple
            ? require("../../../assets/images/auth-apple.png")
            : require("../../../assets/images/auth-google.png")
        }
        style={styles.socialIcon}
        resizeMode="contain"
        accessible={false}
      />
      <Text style={styles.socialText}>Continue with {apple ? "Apple" : "Google"}</Text>
    </Pressable>
  );
}

export default function ClerkAuthScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const { user, isLoaded: userLoaded } = useUser();
  const { signIn, fetchStatus: signInFetchStatus } = useSignIn();
  const { signUp, fetchStatus: signUpFetchStatus } = useSignUp();
  const { startSSOFlow } = useSSO();
  const { width } = useWindowDimensions();

  const [signInMode, setSignInMode] = useState(false);
  const [step, setStep] = useState<AuthStep>("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);

  const busy =
    working || signInFetchStatus === "fetching" || signUpFetchStatus === "fetching";
  const viewportWidth =
    Platform.OS === "web" && typeof window !== "undefined" ? window.innerWidth : width;

  const showError = (message: string) => {
    setNotice("");
    setErrorMessage(message);
  };

  const completeSignIn = async () => {
    const { error } = await signIn.finalize();
    if (error) showError(error.longMessage ?? error.message);
  };

  const completeSignUp = async () => {
    const { error } = await signUp.finalize();
    if (error) showError(error.longMessage ?? error.message);
  };

  const handlePasswordSubmit = async () => {
    setErrorMessage("");
    setNotice("");
    if (!email.trim() || !password) {
      showError("Enter your email address and password.");
      return;
    }

    setWorking(true);
    try {
      if (signInMode) {
        const { error } = await signIn.password({
          identifier: email.trim(),
          password,
        });
        if (error) {
          showError(error.longMessage ?? error.message);
        } else if (signIn.status === "complete") {
          await completeSignIn();
        } else if (
          signIn.status === "needs_second_factor" ||
          signIn.status === "needs_client_trust"
        ) {
          const emailCodeAvailable = signIn.supportedSecondFactors.some(
            (factor) => factor.strategy === "email_code",
          );
          if (!emailCodeAvailable) {
            showError("This account needs another verification method to sign in.");
            return;
          }
          const codeResult = await signIn.mfa.sendEmailCode();
          if (codeResult.error) {
            showError(codeResult.error.longMessage ?? codeResult.error.message);
          } else {
            setStep("signin-code");
            setNotice(`A verification code was sent to ${email.trim()}.`);
          }
        } else {
          showError("This sign-in needs an additional step. Please try again.");
        }
        return;
      }

      if (password !== confirmPassword) {
        showError("Your passwords do not match.");
        return;
      }

      const { error } = await signUp.password({
        emailAddress: email.trim(),
        password,
      });
      if (error) {
        showError(error.longMessage ?? error.message);
      } else if (signUp.status === "complete") {
        await completeSignUp();
      } else if (signUp.unverifiedFields.length > 0) {
        const codeResult = await signUp.verifications.sendEmailCode();
        if (codeResult.error) {
          showError(codeResult.error.longMessage ?? codeResult.error.message);
        } else {
          setStep("signup-code");
          setNotice(`A verification code was sent to ${email.trim()}.`);
        }
      } else {
        showError(
          `The account needs more information: ${signUp.missingFields.join(", ")}.`,
        );
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Authentication failed. Try again.");
    } finally {
      setWorking(false);
    }
  };

  const handleCodeSubmit = async () => {
    if (!code.trim()) {
      showError("Enter the verification code.");
      return;
    }
    setErrorMessage("");
    setNotice("");
    setWorking(true);
    try {
      const result =
        step === "signup-code"
          ? await signUp.verifications.verifyEmailCode({ code: code.trim() })
          : await signIn.mfa.verifyEmailCode({ code: code.trim() });
      if (result.error) {
        showError(result.error.longMessage ?? result.error.message);
      } else if (step === "signup-code" && signUp.status === "complete") {
        await completeSignUp();
      } else if (step === "signin-code" && signIn.status === "complete") {
        await completeSignIn();
      } else {
        showError("The code was accepted, but another verification step is required.");
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Verification failed. Try again.");
    } finally {
      setWorking(false);
    }
  };

  const handleStartPasswordReset = async () => {
    if (!email.trim()) {
      showError("Enter the email address for your account.");
      return;
    }
    setErrorMessage("");
    setNotice("");
    setWorking(true);
    try {
      const createResult = await signIn.create({ identifier: email.trim() });
      if (createResult.error) {
        showError(createResult.error.longMessage ?? createResult.error.message);
        return;
      }
      const result = await signIn.resetPasswordEmailCode.sendCode();
      if (result.error) {
        showError(result.error.longMessage ?? result.error.message);
      } else {
        setStep("forgot-code");
        setNotice(`A password reset code was sent to ${email.trim()}.`);
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Could not send a reset code.");
    } finally {
      setWorking(false);
    }
  };

  const handleResetCode = async () => {
    if (!code.trim()) {
      showError("Enter the reset code.");
      return;
    }
    setErrorMessage("");
    setNotice("");
    setWorking(true);
    try {
      const result = await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() });
      if (result.error) {
        showError(result.error.longMessage ?? result.error.message);
      } else if (signIn.status === "needs_new_password") {
        setStep("forgot-password");
      } else {
        showError("The code was accepted, but the reset could not continue.");
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Could not verify the reset code.");
    } finally {
      setWorking(false);
    }
  };

  const handleNewPassword = async () => {
    if (newPassword.length < 8) {
      showError("Your new password must be at least 8 characters.");
      return;
    }
    setErrorMessage("");
    setNotice("");
    setWorking(true);
    try {
      const result = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
      });
      if (result.error) {
        showError(result.error.longMessage ?? result.error.message);
      } else if (signIn.status === "complete") {
        await completeSignIn();
      } else {
        showError("The password was updated, but sign-in could not be completed.");
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Could not update your password.");
    } finally {
      setWorking(false);
    }
  };

  const handleSocialSignIn = async (provider: "google" | "apple") => {
    setErrorMessage("");
    setNotice("");
    setWorking(true);
    try {
      await startSSOFlow({ strategy: `oauth_${provider}` });
    } catch (error) {
      showError(error instanceof Error ? error.message : "Social sign-in failed. Try again.");
    } finally {
      setWorking(false);
    }
  };

  const switchAuthMode = async () => {
    setErrorMessage("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
    setCode("");
    setSignInMode(!signInMode);
    setStep("form");
    await Promise.all([signIn.reset(), signUp.reset()]);
  };

  const goBack = () => {
    setErrorMessage("");
    setNotice("");
    if (step !== "form") {
      setStep("form");
      setCode("");
      return;
    }
    void switchAuthMode();
  };

  if (!isLoaded || !userLoaded) {
    return (
      <SafeAreaView style={[styles.safe, styles.loading]}>
        <ActivityIndicator size="large" color={BLUE} />
      </SafeAreaView>
    );
  }

  if (isSignedIn) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.signedInScreen}>
          <Brand />
          <Text style={styles.signedInTitle}>You’re signed in</Text>
          <Text style={styles.signedInEmail}>
            {user?.primaryEmailAddress?.emailAddress ?? user?.username ?? "Welcome to Stangram."}
          </Text>
          <Pressable style={styles.primaryButton} onPress={() => void signOut()}>
            <Text style={styles.primaryText}>Sign Out</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const isForm = step === "form";
  const showEmail = isForm || step === "forgot-email";
  const showPassword = isForm;
  const showConfirmPassword = isForm && !signInMode;
  const showVerificationCode = step === "signup-code" || step === "signin-code" || step === "forgot-code";
  const showNewPassword = step === "forgot-password";
  const primaryLabel =
    step === "signup-code"
      ? "Verify Email"
      : step === "signin-code"
        ? "Verify & Sign In"
        : step === "forgot-email"
          ? "Send Reset Code"
          : step === "forgot-code"
            ? "Verify Code"
            : step === "forgot-password"
              ? "Reset Password"
              : signInMode
                ? "Sign In"
                : "Create Account";
  const handlePrimaryAction =
    step === "form"
      ? handlePasswordSubmit
      : step === "signup-code" || step === "signin-code"
        ? handleCodeSubmit
        : step === "forgot-email"
          ? handleStartPasswordReset
          : step === "forgot-code"
            ? handleResetCode
            : handleNewPassword;

  const heading =
    step === "signup-code"
      ? "Verify your email"
      : step === "signin-code"
        ? "Verify it’s you"
        : step === "forgot-email"
          ? "Reset Password"
          : step === "forgot-code"
            ? "Enter reset code"
            : step === "forgot-password"
              ? "Choose a new password"
              : signInMode
                ? "Sign In"
                : "Create Account";
  const subtitle =
    step === "signup-code" || step === "signin-code" || step === "forgot-code"
      ? `Enter the code sent to ${email.trim()}.`
      : step === "forgot-email"
        ? "We’ll email you a code to reset your password."
        : step === "forgot-password"
          ? "Choose a new password for your account."
          : signInMode
            ? "Welcome back!"
            : "Join our growing community.";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.contentShell, { width: Math.max(viewportWidth - 48, 280) }]}>
            <View style={styles.topBar}>
              <Pressable
                accessibilityLabel="Go back"
                accessibilityRole="button"
                onPress={goBack}
                style={styles.backButton}
              >
                <Text style={styles.backArrow}>‹</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setNotice("Contact support if you need help signing in.")}>
                <Text style={styles.help}>Need Help?</Text>
              </Pressable>
            </View>

            <Brand />
            <Text style={styles.heading}>{heading}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            <View style={styles.form}>
              {showEmail ? (
                <Field
                  icon="user"
                  placeholder="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />
              ) : null}
              {showPassword ? (
                <Field
                  icon="lock"
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secure
                />
              ) : null}
              {showConfirmPassword ? (
                <Field
                  icon="lock"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secure
                />
              ) : null}
              {showVerificationCode ? (
                <Field
                  icon="user"
                  placeholder="Verification Code"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                />
              ) : null}
              {showNewPassword ? (
                <Field
                  icon="lock"
                  placeholder="New Password"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secure
                />
              ) : null}
            </View>

            {signInMode && step === "form" ? (
              <Pressable
                style={styles.forgot}
                onPress={() => {
                  setErrorMessage("");
                  setNotice("");
                  setStep("forgot-email");
                }}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>
            ) : null}

            {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
            {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}

            <Pressable
              style={[styles.primaryButton, busy && styles.disabled]}
              onPress={() => void handlePrimaryAction()}
              disabled={busy}
              accessibilityRole="button"
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryText}>{primaryLabel}</Text>
              )}
            </Pressable>
            <View nativeID="clerk-captcha" />

            {isForm ? (
              <>
                <View style={styles.divider}>
                  <View style={styles.rule} />
                  <Text style={styles.or}>or</Text>
                  <View style={styles.rule} />
                </View>
                <View style={styles.socials}>
                  <SocialButton
                    onPress={() => void handleSocialSignIn("google")}
                    disabled={busy}
                  />
                  <SocialButton
                    apple
                    onPress={() => void handleSocialSignIn("apple")}
                    disabled={busy}
                  />
                </View>
              </>
            ) : null}

            {isForm ? (
              <Text style={styles.accountPrompt}>
                {signInMode ? "Don’t have an account? " : "Already have an account? "}
                <Text style={styles.link} onPress={() => void switchAuthMode()}>
                  {signInMode ? "Create Account" : "Sign In"}
                </Text>
              </Text>
            ) : step === "forgot-email" || step === "forgot-code" || step === "forgot-password" ? (
              <Text style={styles.accountPrompt}>
                Remember your password?{" "}
                <Text
                  style={styles.link}
                  onPress={() => {
                    setErrorMessage("");
                    setNotice("");
                    setStep("form");
                  }}
                >
                  Sign In
                </Text>
              </Text>
            ) : (
              <Text style={styles.accountPrompt}>
                Didn’t receive a code?{" "}
                <Text
                  style={styles.link}
                  onPress={() => {
                    setErrorMessage("");
                    if (step === "signup-code") {
                      void signUp.verifications.sendEmailCode().then(({ error }) => {
                        if (error) showError(error.longMessage ?? error.message);
                        else setNotice(`A new code was sent to ${email.trim()}.`);
                      });
                    } else if (step === "signin-code") {
                      void signIn.mfa.sendEmailCode().then(({ error }) => {
                        if (error) showError(error.longMessage ?? error.message);
                        else setNotice(`A new code was sent to ${email.trim()}.`);
                      });
                    } else {
                      void signIn.resetPasswordEmailCode.sendCode().then(({ error }) => {
                        if (error) showError(error.longMessage ?? error.message);
                        else setNotice(`A new code was sent to ${email.trim()}.`);
                      });
                    }
                  }}
                >
                  Resend
                </Text>
              </Text>
            )}

            {!signInMode && isForm ? (
              <View style={styles.privacy}>
                <View style={styles.shield}>
                  <Text style={styles.shieldCheck}>✓</Text>
                </View>
                <View>
                  <Text style={styles.privacyTitle}>Your information is safe with us.</Text>
                  <Text style={styles.privacyCopy}>We respect your privacy.</Text>
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, width: "100%", backgroundColor: "#fbfcff" },
  loading: { alignItems: "center", justifyContent: "center" },
  flex: { flex: 1, width: "100%" },
  scrollContent: { flexGrow: 1, width: "100%", paddingBottom: 10 },
  contentShell: { flexGrow: 1, marginHorizontal: 24, justifyContent: "space-between" },
  topBar: { height: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backButton: { width: 40, height: 40, justifyContent: "center" },
  backArrow: { color: NAVY, fontSize: 39, lineHeight: 42, fontWeight: "300" },
  help: { color: BLUE, fontSize: 15, fontWeight: "600" },
  brand: { alignItems: "center", marginTop: 12 },
  markImage: { width: 84, height: 74 },
  brandName: { color: NAVY, fontSize: 38, lineHeight: 46, fontWeight: "800", letterSpacing: -1.3 },
  heading: { marginTop: 17, textAlign: "center", color: NAVY, fontSize: 25, lineHeight: 32, fontWeight: "800", letterSpacing: -0.7 },
  subtitle: { textAlign: "center", color: "#213b72", fontSize: 17, lineHeight: 23, marginTop: 2 },
  form: { marginTop: 20, gap: 9 },
  field: { height: 53, flexDirection: "row", alignItems: "center", borderRadius: 18, borderWidth: 1, borderColor: "#dce5fc", backgroundColor: "#fff", paddingHorizontal: 16, shadowColor: "#6284c8", shadowOpacity: 0.08, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  fieldIcon: { width: 30, height: 26, position: "relative", justifyContent: "center" },
  userHead: { width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: "#254976", position: "absolute", left: 5, top: 0 },
  userBody: { width: 20, height: 10, borderTopLeftRadius: 10, borderTopRightRadius: 10, borderWidth: 2, borderColor: "#254976", position: "absolute", left: 1, bottom: 1 },
  lockShackle: { width: 12, height: 10, borderWidth: 2, borderColor: "#254976", borderBottomWidth: 0, borderTopLeftRadius: 7, borderTopRightRadius: 7, position: "absolute", left: 5, top: 1 },
  lockBody: { width: 22, height: 16, borderWidth: 2, borderColor: "#254976", borderRadius: 4, position: "absolute", left: 0, bottom: 0 },
  input: { flex: 1, color: NAVY, fontSize: 17, paddingVertical: 0 },
  eyeIcon: { width: 24, height: 20, marginHorizontal: 2, alignItems: "center", justifyContent: "center" },
  eyeOutline: { width: 18, height: 12, borderWidth: 1.6, borderColor: "#344d7c", borderRadius: 10 },
  eyePupil: { position: "absolute", width: 7, height: 7, borderRadius: 4, borderWidth: 1.5, borderColor: "#344d7c", backgroundColor: "#344d7c" },
  eyeSlash: { position: "absolute", width: 24, height: 1.6, backgroundColor: "#344d7c", transform: [{ rotate: "45deg" }] },
  forgot: { alignSelf: "flex-end", paddingTop: 8 },
  forgotText: { color: BLUE, fontWeight: "600" },
  errorText: { color: "#c52e39", fontSize: 13, marginTop: 9, textAlign: "center" },
  noticeText: { color: "#254976", fontSize: 13, marginTop: 9, textAlign: "center" },
  primaryButton: { height: 52, marginTop: 19, borderRadius: 28, backgroundColor: BLUE, alignItems: "center", justifyContent: "center", shadowColor: BLUE, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  primaryText: { color: "white", fontSize: 17, fontWeight: "700" },
  disabled: { opacity: 0.65 },
  divider: { flexDirection: "row", alignItems: "center", gap: 13, marginTop: 15, marginBottom: 12 },
  rule: { height: 1, flex: 1, backgroundColor: "#bdccef" },
  or: { color: NAVY, fontSize: 16 },
  socials: { gap: 9 },
  socialButton: { height: 49, borderRadius: 25, borderWidth: 1.2, borderColor: "#b4c6ee", flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  socialIcon: { position: "absolute", left: "19%", width: 32, height: 32 },
  socialText: { color: "#101936", fontSize: 16, fontWeight: "600", letterSpacing: -0.3, transform: [{ translateX: 20 }] },
  accountPrompt: { color: "#092b70", textAlign: "center", fontSize: 15, marginTop: 16 },
  link: { color: BLUE, fontWeight: "600" },
  privacy: { minHeight: 49, marginTop: 12, borderRadius: 26, backgroundColor: "#e0ebff", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  shield: { width: 25, height: 29, backgroundColor: BLUE, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  shieldCheck: { color: "#fff", fontSize: 17, fontWeight: "800" },
  privacyTitle: { color: BLUE, fontSize: 12, lineHeight: 16, fontWeight: "500" },
  privacyCopy: { color: "#17326c", fontSize: 12, lineHeight: 15 },
  signedInScreen: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  signedInTitle: { color: NAVY, fontSize: 25, lineHeight: 32, fontWeight: "800", marginTop: 30 },
  signedInEmail: { color: "#213b72", fontSize: 16, marginTop: 12, textAlign: "center" },
});
