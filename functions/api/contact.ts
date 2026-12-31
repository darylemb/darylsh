import {
    handleContactRequest,
    type ContactEnv,
} from "../../src/lib/contact-handler";

interface PagesContext {
    request: Request;
    env: ContactEnv;
}

export async function onRequest(context: PagesContext): Promise<Response> {
    return handleContactRequest(context.request, context.env);
}
