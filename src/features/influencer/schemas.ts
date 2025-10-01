import { z } from 'zod';

export const influencerChannelSchema = z.object({
  channel_type: z.enum(['blog', 'instagram', 'youtube', 'tiktok', 'threads'], {
    required_error: '채널 유형을 선택해주세요',
  }),
  channel_name: z.string().min(1, '채널명을 입력해주세요').max(255, '채널명은 255자 이하여야 합니다'),
  channel_url: z.string().url('올바른 URL을 입력해주세요'),
  follower_count: z.number()
    .min(0, '팔로워수는 0 이상이어야 합니다')
    .int('팔로워수는 정수여야 합니다'),
});

export const influencerProfileSchema = z.object({
  birth_date: z.string()
    .min(1, '생년월일을 입력해주세요')
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 14;
    }, {
      message: '만 14세 이상만 가입 가능합니다',
    }),
  channels: z.array(influencerChannelSchema)
    .min(1, '최소 1개 이상의 SNS 채널을 등록해주세요')
    .max(10, '최대 10개까지 채널 등록 가능합니다'),
});

export type InfluencerChannelInput = z.infer<typeof influencerChannelSchema>;
export type InfluencerProfileInput = z.infer<typeof influencerProfileSchema>;
