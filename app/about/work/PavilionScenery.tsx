import styles from './work.module.css';

export default function PavilionScenery() {
  return (
    <svg className={styles.pavilionScenery} viewBox="0 5 340 1088" aria-hidden="true">
      <defs>
        <linearGradient id="work-rear-wall" x2=".9" y2="1">
          <stop stopColor="#d5d1f3" />
          <stop offset="1" stopColor="#e0d1ee" />
        </linearGradient>
        <linearGradient id="work-arch-edge" x1=".12" x2="1" y1=".2" y2=".68">
          <stop stopColor="#e7d9f3" />
          <stop offset=".55" stopColor="#d9c2ea" />
          <stop offset="1" stopColor="#eadcf6" />
        </linearGradient>
        <linearGradient id="work-arch-reveal" x1=".72" x2=".3" y1=".04" y2="1">
          <stop stopColor="#bca2de" />
          <stop offset=".45" stopColor="#d4bee9" />
          <stop offset="1" stopColor="#e4d6ef" />
        </linearGradient>
        <linearGradient id="work-inner-wall" x2="1" y2=".5">
          <stop stopColor="#eee5fa" />
          <stop offset=".45" stopColor="#fbf0f7" />
          <stop offset="1" stopColor="#ebe1f3" />
        </linearGradient>
        <linearGradient id="work-pier" x2=".64" y2="1">
          <stop stopColor="#baacd9" />
          <stop offset=".34" stopColor="#d7c9e9" />
          <stop offset="1" stopColor="#e9d9f2" />
        </linearGradient>
        <linearGradient id="work-ledge" x2=".2" y2="1">
          <stop stopColor="#fff9fc" />
          <stop offset="1" stopColor="#ede5f6" />
        </linearGradient>
        <linearGradient id="work-arcade" x2=".25" y2="1">
          <stop stopColor="#c4c0eb" />
          <stop offset=".55" stopColor="#dedaf5" />
          <stop offset="1" stopColor="#eeedf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="work-bridge-face" x2="1" y2=".7">
          <stop stopColor="#c4c5ec" />
          <stop offset="1" stopColor="#ded6ee" />
        </linearGradient>
        <linearGradient id="work-footing" gradientUnits="userSpaceOnUse" x1="4" y1="1063" x2="730" y2="1063">
          <stop stopColor="#c8e1e8" />
          <stop offset=".45" stopColor="#ded9f1" />
          <stop offset="1" stopColor="#eae9f7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="work-wall-fog" gradientUnits="userSpaceOnUse" x1="128" y1="845" x2="340" y2="1075">
          <stop stopColor="#f6f4fc" stopOpacity="0" />
          <stop offset="1" stopColor="#f5f2fa" stopOpacity=".88" />
        </linearGradient>
      </defs>

      {/* The footing continues past the tower into the page. */}
      <path d="M8 1021 151 1005 244 1036 690 1093H8Z" fill="url(#work-footing)" />

      <path d="M8 31 46 16 192 32 170 61 57 184 51 815 8 828Z" fill="url(#work-rear-wall)" />
      <path d="M16 177C39 92 105 31 191 31C280 31 340 104 340 191V810L17 831Z" fill="url(#work-arch-edge)" />
      <path d="M51 184C66 108 121 49 193 49C269 49 325 112 325 193V815L51 827Z" fill="url(#work-arch-reveal)" />
      <path d="M70 193C70 127 119 69 185 69C250 69 303 126 303 193V815L70 845Z" fill="url(#work-inner-wall)" />
      <path d="M8 191 51 185V813L8 826Z" fill="url(#work-pier)" />
      <path d="M18 161 71 176 70 194 18 182Z" fill="url(#work-ledge)" />
      <path d="M8 191 51 191 20 184 8 186Z" fill="#c2b3df" opacity=".55" />
      <path d="M52 188 70 194V813L52 823Z" fill="#f8edf6" opacity=".68" />
      <path d="M326 194H340V810L326 818Z" fill="#f0e5fa" opacity=".43" />

      {/* The upper landing and its two recessed arches. */}
      <path d="M8 815 52 809 303 797 340 809 226 847 149 875 8 840Z" fill="url(#work-ledge)" />
      <path d="M147 871 340 809V1033L147 1092Z" fill="url(#work-arcade)" />
      <path d="M229 966V885C229 866 242 858 251 860C259 860 264 868 264 881V956Z" fill="#f2effb" />
      <path d="M286 946V876C286 854 296 843 308 843C318 843 325 853 325 869V935Z" fill="#f5f2fc" />
      <path d="M155 912 340 856V1050L155 1093Z" fill="url(#work-wall-fog)" />

      {/* Stair treads and risers lead to the bridge in the foreground. */}
      <path d="M8 815 45 810 194 878 208 891 8 940Z" fill="#cfc4e9" />
      <path d="M8 815 46 810 99 826 98 837 49 825Z" fill="#f4edfb" />
      <path d="M49 825 98 837 98 846 49 834Z" fill="#e4d9f1" />
      <path d="M98 837 133 840 134 849 98 846Z" fill="#fff8fc" />
      <path d="M98 846 134 849 134 859 98 853Z" fill="#e1d4ed" />
      <path d="M134 849 171 854 172 865 134 859Z" fill="#fff8fb" />
      <path d="M134 859 172 865 172 874 134 870Z" fill="#dfd0e9" />
      <path d="M172 865 199 874 199 884 172 874Z" fill="#fff9f9" />
      <path d="M172 874 199 884V894L172 884Z" fill="#e3d7ef" />
      <path d="M8 933 199 883 231 895 8 988Z" fill="url(#work-ledge)" />
      <path d="M97 1093V1027C97 1003 113 979 140 969C168 959 192 977 192 1002V1093Z" fill="#cce1eb" />
      <path d="M97 1022C105 998 119 981 137 974C148 980 154 993 153 1018V1040L97 1027Z" fill="#f0f1fb" />
      <path d="M136 974C161 956 192 974 192 1003V1093H153V1018C154 994 148 981 136 974Z" fill="#bfb2d6" />
      <path fillRule="evenodd" d="M8 987 231 895V1037L192 1050V1093H8Z
        M97 1093V1027C97 1001 116 976 140 969C167 961 192 977 192 1003V1093Z" fill="url(#work-bridge-face)" />
      <path d="M8 1055C93 1033 193 1044 277 1066L528 1093H8Z" fill="url(#work-footing)" opacity=".18" />
    </svg>
  );
}
