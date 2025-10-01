import { z } from 'zod';

export const campaignSchema = z.object({
  title: z.string()
    .min(5, '제목은 최소 5자 이상이어야 합니다')
    .max(100, '제목은 최대 100자까지 가능합니다'),
  description: z.string()
    .min(20, '상세 설명은 최소 20자 이상이어야 합니다')
    .max(5000, '상세 설명은 최대 5000자까지 가능합니다')
    .optional(),
  store_name: z.string().min(1, '매장명을 입력해주세요').max(255),
  store_location: z.string().min(1, '매장 위치를 입력해주세요'),
  benefits: z.string().min(1, '제공 혜택을 입력해주세요'),
  mission: z.string().min(1, '미션 내용을 입력해주세요'),
  recruitment_start_date: z.string().min(1, '모집 시작일을 선택해주세요'),
  recruitment_end_date: z.string().min(1, '모집 종료일을 선택해주세요'),
  experience_start_date: z.string().optional(),
  experience_end_date: z.string().optional(),
  recruitment_count: z.number()
    .min(1, '최소 1명 이상 모집해야 합니다')
    .max(100, '최대 100명까지 모집 가능합니다'),
}).refine((data) => {
  return new Date(data.recruitment_end_date) >= new Date(data.recruitment_start_date);
}, {
  message: '모집 종료일은 시작일보다 빠를 수 없습니다',
  path: ['recruitment_end_date'],
});

export type CampaignInput = z.infer<typeof campaignSchema>;

export const applicationSchema = z.object({
  message: z.string()
    .min(10, '각오 한마디는 최소 10자 이상이어야 합니다')
    .max(500, '각오 한마디는 최대 500자까지 가능합니다'),
  visit_date: z.string()
    .min(1, '방문 예정일자를 선택해주세요')
    .refine((date) => {
      return new Date(date) >= new Date(new Date().setHours(0, 0, 0, 0));
    }, {
      message: '방문 예정일자는 오늘 이후여야 합니다',
    }),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
