import { Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { saveMediaFile } from '../../utils/mediaDb';

export function AdminContentTab() {
  const { state, updateContent } = useStore();
  const { content } = state;

  const uploadTeamPhoto = async (idx: number, files: FileList | null) => {
    if (!files?.[0]) return;
    const saved = await saveMediaFile(files[0]);
    updateContent({
      ...content,
      teamMembers: content.teamMembers.map((m, i) =>
        i === idx ? { ...m, image: saved.dataUrl } : m
      ),
    });
  };

  const uploadFarmStoryPhoto = async (files: FileList | null) => {
    if (!files?.[0]) return;
    const saved = await saveMediaFile(files[0]);
    updateContent({ ...content, farmStoryImage: saved.dataUrl });
  };

  return (
    <div className="space-y-6">
      {/* Hero Copy */}
      <section className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
        <h3 className="text-sm font-semibold text-[#22241F]">Hero &amp; Intro Storytelling</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">Hero Eyebrow</span>
            <input
              type="text"
              value={content.heroEyebrow}
              onChange={(e) => updateContent({ ...content, heroEyebrow: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase text-[#20392D]">Hero Headline</span>
            <input
              type="text"
              value={content.heroHeadline}
              onChange={(e) => updateContent({ ...content, heroHeadline: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-xs font-semibold uppercase text-[#20392D]">Hero Subheadline</span>
          <textarea
            rows={2}
            value={content.heroSubheadline}
            onChange={(e) => updateContent({ ...content, heroSubheadline: e.target.value })}
            className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          />
        </label>
      </section>

      {/* Farm Story & Photo */}
      <section className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#22241F]">Our Farm &amp; History</h3>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EFEAD9] text-xs font-medium rounded-sm cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Replace Farm Photo
            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadFarmStoryPhoto(e.target.files)}
              className="hidden"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-xs font-semibold uppercase text-[#20392D]">Farm Section Headline</span>
          <input
            type="text"
            value={content.farmIntroHeadline}
            onChange={(e) => updateContent({ ...content, farmIntroHeadline: e.target.value })}
            className="mt-1 w-full px-3 py-2 bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          />
        </label>
        {content.farmIntroParagraphs.map((para, idx) => (
          <textarea
            key={idx}
            rows={2}
            value={para}
            onChange={(e) =>
              updateContent({
                ...content,
                farmIntroParagraphs: content.farmIntroParagraphs.map((p, i) =>
                  i === idx ? e.target.value : p
                ),
              })
            }
            className="w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#20392D]/20 rounded-sm"
          />
        ))}
      </section>

      {/* Trust Indicators */}
      <section className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
        <h3 className="text-sm font-semibold text-[#22241F]">Trust Indicators</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {content.trustIndicators.map((t, idx) => (
            <div
              key={t.id}
              className="p-3.5 bg-[#FAF8F2] border border-[#20392D]/12 rounded-sm space-y-2 text-xs"
            >
              <input
                type="text"
                value={t.title}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    trustIndicators: content.trustIndicators.map((item, i) =>
                      i === idx ? { ...item, title: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm font-semibold"
              />
              <textarea
                rows={2}
                value={t.detail}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    trustIndicators: content.trustIndicators.map((item, i) =>
                      i === idx ? { ...item, detail: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Team Members */}
      <section className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
        <h3 className="text-sm font-semibold text-[#22241F]">People Behind the Farm</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.teamMembers.map((m, idx) => (
            <div
              key={m.id}
              className="p-3.5 bg-[#FAF8F2] border border-[#20392D]/12 rounded-sm space-y-2.5 text-xs"
            >
              <div className="flex items-center gap-3">
                <img
                  src={m.image}
                  alt={m.name}
                  className="w-14 h-14 object-cover rounded-sm border border-[#20392D]/15"
                />
                <label className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-[#20392D]/20 rounded-sm cursor-pointer">
                  <Upload className="w-3 h-3" />
                  Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadTeamPhoto(idx, e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                value={m.name}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    teamMembers: content.teamMembers.map((item, i) =>
                      i === idx ? { ...item, name: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm font-semibold"
              />
              <input
                type="text"
                value={m.role}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    teamMembers: content.teamMembers.map((item, i) =>
                      i === idx ? { ...item, role: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm"
              />
              <textarea
                rows={2}
                value={m.bio}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    teamMembers: content.teamMembers.map((item, i) =>
                      i === idx ? { ...item, bio: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Process & Testimonials Quick Edit */}
      <section className="bg-white border border-[#20392D]/15 p-5 rounded-sm space-y-4">
        <h3 className="text-sm font-semibold text-[#22241F]">
          Sample Testimonials (Explicitly Demo-Badged)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.testimonials.map((t, idx) => (
            <div
              key={t.id}
              className="p-3.5 bg-[#FAF8F2] border border-[#20392D]/12 rounded-sm space-y-2 text-xs"
            >
              <input
                type="text"
                value={t.author}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    testimonials: content.testimonials.map((item, i) =>
                      i === idx ? { ...item, author: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm font-semibold"
              />
              <textarea
                rows={3}
                value={t.quote}
                onChange={(e) =>
                  updateContent({
                    ...content,
                    testimonials: content.testimonials.map((item, i) =>
                      i === idx ? { ...item, quote: e.target.value } : item
                    ),
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white border border-[#20392D]/20 rounded-sm"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
