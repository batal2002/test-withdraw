import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const { handlers, signOut, auth } = NextAuth({
    providers: [
        CredentialsProvider({
            name: "Mock",
            credentials: {
                email: {
                    type: "email",
                    label: "Email",
                    placeholder: "admin@test.com",
                },
                password: {
                    type: "password",
                    label: "Password",
                    placeholder: "1234",
                },
            },
            authorize: async (credentials) => {
                if (credentials?.email === "admin@test.com" && credentials?.password === "1234") {
                    return {
                        id: "1",
                        name: "Admin",
                        email: "admin@test.com",
                        role: "admin",
                    };
                }

                return null;
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 3600,
    },
    callbacks: {
        async authorized({ auth }) {
            return !!auth?.user;
        },
    },
    secret: process.env.AUTH_SECRET ?? "secret",
});
