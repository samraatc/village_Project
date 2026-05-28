import { useParams, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Wallet,
  TrendingUp,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";
import { commentsApi, projectsApi } from "@/api/endpoints";
import { Seo } from "@/components/ui/Seo";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { currency } from "@/lib/cn";

export default function ProjectDetails() {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();

  const { data: project, isLoading } = useQuery({
    queryKey: ["projects", slug],
    queryFn: () => projectsApi.bySlug(slug!),
    enabled: !!slug,
  });

  const { data: commentsRes } = useQuery({
    queryKey: ["comments", { project: project?._id }],
    queryFn: () => commentsApi.list({ project: project!._id, limit: 50 }),
    enabled: !!project?._id,
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<{ content: string }>();

  const addComment = useMutation({
    mutationFn: (content: string) =>
      commentsApi.create({ content, project: project!._id }),
    onSuccess: () => {
      toast.success("Comment submitted — awaiting moderation");
      reset();
      queryClient.invalidateQueries({ queryKey: ["comments", { project: project?._id }] });
    },
    onError: () => toast.error("Could not submit comment"),
  });

  if (isLoading) {
    return (
      <div className="container-page space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container-page">
        <EmptyState
          title="Project not found"
          description="The project you're looking for may have been removed or not yet published."
          action={
            <Link to="/projects">
              <Button variant="outline">Back to projects</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const utilizationPct =
    project.budget > 0 ? Math.min(100, (project.spent / project.budget) * 100) : 0;

  return (
    <>
      <Seo
        title={project.title}
        description={project.summary ?? project.description.slice(0, 160)}
        image={project.coverImage?.url}
        type="article"
        canonical={`/projects/${project.slug}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Project",
          name: project.title,
          description: project.summary ?? project.description.slice(0, 160),
          dateCreated: project.createdAt,
          image: project.coverImage?.url,
        }}
      />

      <article className="container-page">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-clay-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> All projects
        </Link>

        <header className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <Badge variant="info">{project.category}</Badge>
              {project.isFeatured && <Badge variant="warning">Featured</Badge>}
              <span className="text-xs text-ink-muted inline-flex items-center gap-1 ml-auto">
                <Eye className="w-3.5 h-3.5" />
                {project.views.toLocaleString()} views
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink leading-tight text-balance">
              {project.title}
            </h1>
            {project.summary && (
              <p className="text-base sm:text-lg text-ink-muted text-pretty">{project.summary}</p>
            )}
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
              {project.location?.name && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {project.location.name}
                </span>
              )}
              {project.startDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Started {new Date(project.startDate).toLocaleDateString()}
                </span>
              )}
              {project.expectedCompletionDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  Expected{" "}
                  {new Date(project.expectedCompletionDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          {/* Side stat card */}
          <aside className="card p-5 space-y-5 h-fit">
            <div>
              <div className="text-xs uppercase tracking-wide text-ink-muted">Progress</div>
              <div className="font-display text-3xl text-ink mt-1">{project.progress}%</div>
              <ProgressBar value={project.progress} className="mt-2" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-ink-muted">Budget</div>
                <div className="font-semibold text-ink inline-flex items-center gap-1">
                  <Wallet className="w-4 h-4 text-clay-600" /> {currency(project.budget)}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-muted">Spent</div>
                <div className="font-semibold text-ink inline-flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-sage-600" /> {currency(project.spent)}
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-muted mb-1">Budget utilization</div>
              <ProgressBar value={utilizationPct} variant="warning" />
            </div>
            {project.fundingSource && (
              <div>
                <div className="text-xs text-ink-muted">Funded by</div>
                <div className="text-sm font-medium text-ink">{project.fundingSource}</div>
              </div>
            )}
          </aside>
        </header>

        {/* Cover */}
        {project.coverImage?.url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-[16/8] sm:aspect-[16/7] rounded-2xl overflow-hidden mb-8 bg-cream-100"
          >
            <img
              src={project.coverImage.url}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <section>
              <h2 className="font-display text-xl sm:text-2xl text-ink mb-3">About this project</h2>
              <div className="prose prose-stone max-w-none text-ink-muted whitespace-pre-line">
                {project.description}
              </div>
            </section>

            {/* Milestones */}
            {project.milestones?.length > 0 && (
              <section>
                <h2 className="font-display text-xl sm:text-2xl text-ink mb-3">Milestones</h2>
                <ol className="space-y-3">
                  {project.milestones.map((m, i) => (
                    <li key={m._id ?? i} className="card p-4 flex items-start gap-3">
                      <span
                        className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${
                          m.status === "completed"
                            ? "bg-sage-100 text-sage-700"
                            : "bg-cream-200 text-cream-800"
                        }`}
                      >
                        {m.status === "completed" ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </span>
                      <div>
                        <div className="font-medium text-ink">{m.title}</div>
                        {m.description && (
                          <div className="text-sm text-ink-muted">{m.description}</div>
                        )}
                        {m.dueDate && (
                          <div className="text-xs text-ink-muted mt-1">
                            Due {new Date(m.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Updates timeline */}
            {project.updates?.length > 0 && (
              <section>
                <h2 className="font-display text-xl sm:text-2xl text-ink mb-3">Project updates</h2>
                <ol className="relative border-l-2 border-cream-200 ml-3 space-y-5">
                  {project.updates
                    .slice()
                    .reverse()
                    .map((u, i) => (
                      <li key={u._id ?? i} className="pl-5 relative">
                        <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-clay-600 ring-4 ring-cream-50" />
                        <div className="text-xs text-ink-muted">
                          {new Date(u.postedAt).toLocaleString()}
                        </div>
                        <h4 className="font-medium text-ink mt-1">{u.title}</h4>
                        <p className="text-sm text-ink-muted mt-1 whitespace-pre-line">
                          {u.message}
                        </p>
                      </li>
                    ))}
                </ol>
              </section>
            )}

            {/* Comments */}
            <section>
              <h2 className="font-display text-xl sm:text-2xl text-ink mb-3">
                Community discussion
              </h2>
              {isAuthenticated ? (
                <form
                  onSubmit={handleSubmit((d) => addComment.mutate(d.content))}
                  className="card p-4 space-y-3"
                >
                  <Textarea
                    placeholder={`Share your thoughts, ${user?.name?.split(" ")[0] ?? "neighbour"}…`}
                    rows={3}
                    {...register("content", {
                      required: "Please write a message",
                      maxLength: { value: 2000, message: "2000 character limit" },
                    })}
                    error={errors.content?.message}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      loading={isSubmitting || addComment.isPending}
                      rightIcon={<Send className="w-4 h-4" />}
                    >
                      Post comment
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="card p-4 text-center text-sm text-ink-muted">
                  <Link to="/login" className="text-clay-700 font-medium">
                    Sign in
                  </Link>{" "}
                  to join the conversation.
                </div>
              )}

              <div className="mt-5 space-y-3">
                {(commentsRes?.items ?? []).length === 0 ? (
                  <EmptyState
                    title="No comments yet"
                    description="Be the first to share your perspective on this project."
                  />
                ) : (
                  commentsRes!.items.map((c) => (
                    <div key={c._id} className="card p-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-full bg-clay-100 text-clay-700 grid place-items-center text-xs font-semibold">
                            {typeof c.author === "object" ? c.author.name?.[0]?.toUpperCase() : "U"}
                          </span>
                          <div className="text-sm">
                            <div className="font-medium text-ink">
                              {typeof c.author === "object" ? c.author.name : "User"}
                            </div>
                            <div className="text-xxs text-ink-muted">
                              {new Date(c.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-ink whitespace-pre-line">{c.content}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right column: documents, gallery, tags */}
          <aside className="space-y-6">
            {project.documents?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-display text-lg text-ink mb-3">Documents</h3>
                <ul className="space-y-2">
                  {project.documents.map((d, i) => (
                    <li key={i}>
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-clay-700 hover:text-clay-800"
                      >
                        <FileText className="w-4 h-4" /> {d.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.gallery?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-display text-lg text-ink mb-3">Gallery</h3>
                <div className="grid grid-cols-2 gap-2">
                  {project.gallery.map((g, i) => (
                    <a key={i} href={g.url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={g.url}
                        alt={g.caption ?? `Gallery ${i + 1}`}
                        loading="lazy"
                        className="aspect-square object-cover w-full rounded-lg hover:opacity-90 transition"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {project.tags?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-display text-lg text-ink mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <Badge key={t} variant="neutral">
                      #{t}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </>
  );
}
