"use client";

import {
  FormSubmit,
  useAuth,
  useConfig,
  useDocumentInfo,
  useForm,
  useFormFields,
  useFormModified,
  useFormProcessing,
  useOperation,
} from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";
import { useCallback, useState } from "react";

type WorkflowUser = {
  role?: "admin" | "super_admin" | "content_editor" | "batch_editor";
};
type WorkflowStatus =
  "draft" | "pending_review" | "approved" | "published" | "changes_requested";

export function WorkflowHiddenControl() {
  return null;
}

function useEditorialSubmit() {
  const { config } = useConfig();
  const { collectionSlug, globalSlug, id } = useDocumentInfo();
  const { submit } = useForm();
  const operation = useOperation();

  return useCallback(
    async (
      overrides: Record<string, unknown>,
      options: { draft: boolean; skipValidation?: boolean },
    ) => {
      const query = new URLSearchParams({
        depth: "0",
        "fallback-locale": "null",
      });
      if (options.draft) query.set("draft", "true");
      const route = globalSlug
        ? `/globals/${globalSlug}`
        : `/${collectionSlug}${id ? `/${id}` : ""}`;
      const action = formatAdminURL({
        apiRoute: config.routes.api,
        path: `${route}?${query.toString()}` as `/${string}`,
      });

      await submit({
        action,
        method: globalSlug
          ? "POST"
          : operation === "update" || Boolean(id)
            ? "PATCH"
            : "POST",
        overrides,
        skipValidation: options.skipValidation,
      });
    },
    [collectionSlug, config.routes.api, globalSlug, id, operation, submit],
  );
}

function useWorkflowStatus(): WorkflowStatus {
  return useFormFields(([fields]) => {
    const value = fields.reviewStatus?.value;
    return value === "pending_review" ||
      value === "approved" ||
      value === "published" ||
      value === "changes_requested"
      ? value
      : "draft";
  });
}

export function WorkflowSaveDraftButton() {
  const save = useEditorialSubmit();
  const modified = useFormModified();
  const operation = useOperation();
  const processing = useFormProcessing();
  const disabled = processing || (operation === "update" && !modified);

  return (
    <FormSubmit
      buttonId="action-save-draft"
      buttonStyle="secondary"
      disabled={disabled}
      onClick={() =>
        void save(
          { _status: "draft", reviewStatus: "draft" },
          { draft: true, skipValidation: true },
        )
      }
      size="medium"
      type="button"
    >
      {processing ? "Saving draft…" : "Save draft"}
    </FormSubmit>
  );
}

export function WorkflowPublishButton() {
  const submit = useEditorialSubmit();
  const { user } = useAuth<WorkflowUser>();
  const status = useWorkflowStatus();
  const processing = useFormProcessing();
  const role = user?.role;

  if (role === "content_editor" || role === "batch_editor") {
    return (
      <FormSubmit
        buttonId="action-submit-review"
        buttonStyle="primary"
        disabled={processing}
        onClick={() =>
          void submit(
            { _status: "draft", reviewStatus: "pending_review" },
            { draft: true },
          )
        }
        size="medium"
        type="button"
      >
        {processing ? "Submitting…" : "Submit for review"}
      </FormSubmit>
    );
  }

  if (role === "admin") {
    if (status === "pending_review") {
      return (
        <FormSubmit
          buttonId="action-approve"
          buttonStyle="primary"
          disabled={processing}
          onClick={() =>
            void submit(
              { _status: "draft", reviewStatus: "approved" },
              { draft: true },
            )
          }
          size="medium"
          type="button"
        >
          {processing ? "Approving…" : "Approve"}
        </FormSubmit>
      );
    }
    if (status === "draft" || status === "changes_requested") {
      return (
        <FormSubmit
          buttonId="action-submit-review"
          buttonStyle="primary"
          disabled={processing}
          onClick={() =>
            void submit(
              { _status: "draft", reviewStatus: "pending_review" },
              { draft: true },
            )
          }
          size="medium"
          type="button"
        >
          {processing ? "Submitting…" : "Submit for review"}
        </FormSubmit>
      );
    }
    return null;
  }

  if (role === "super_admin") {
    if (status === "pending_review") {
      return (
        <FormSubmit
          buttonId="action-approve"
          buttonStyle="primary"
          disabled={processing}
          onClick={() =>
            void submit(
              { _status: "draft", reviewStatus: "approved" },
              { draft: true },
            )
          }
          size="medium"
          type="button"
        >
          {processing ? "Approving…" : "Approve"}
        </FormSubmit>
      );
    }
    return (
      <FormSubmit
        buttonId="action-publish"
        buttonStyle="primary"
        disabled={processing}
        onClick={() =>
          void submit(
            { _status: "published", reviewStatus: "published" },
            { draft: false },
          )
        }
        size="medium"
        type="button"
      >
        {processing ? "Publishing…" : "Publish"}
      </FormSubmit>
    );
  }

  return null;
}

export function WorkflowReviewActions() {
  const submit = useEditorialSubmit();
  const { user } = useAuth<WorkflowUser>();
  const status = useWorkflowStatus();
  const processing = useFormProcessing();
  const [remark, setRemark] = useState("");
  const [error, setError] = useState("");

  if (
    (user?.role !== "admin" && user?.role !== "super_admin") ||
    status !== "pending_review"
  )
    return null;

  const requestChanges = () => {
    const trimmedRemark = remark.trim();
    if (!trimmedRemark) {
      setError("Add a clear remark before requesting changes.");
      return;
    }
    setError("");
    void submit(
      {
        _status: "draft",
        reviewStatus: "changes_requested",
        reviewNote: trimmedRemark,
      },
      { draft: true },
    );
  };

  return (
    <div className="workflow-review-actions">
      <label htmlFor="workflow-review-remark">Request changes</label>
      <div className="workflow-review-actions__controls">
        <input
          aria-describedby={error ? "workflow-review-remark-error" : undefined}
          disabled={processing}
          id="workflow-review-remark"
          onChange={(event) => setRemark(event.target.value)}
          placeholder="Explain what needs to be corrected"
          value={remark}
        />
        <FormSubmit
          buttonId="action-request-changes"
          buttonStyle="error"
          disabled={processing}
          onClick={requestChanges}
          size="medium"
          type="button"
        >
          {processing ? "Sending…" : "Request changes"}
        </FormSubmit>
      </div>
      {error && (
        <p id="workflow-review-remark-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
