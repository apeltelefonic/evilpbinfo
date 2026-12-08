#include <cstdio>
#include <random>
#include <cstdlib>
#include <string>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*31337);
 if(t==1){puts("4\n666 1606 6666 7");return 0;}
 int n = t<4?50:100000; printf("%d\n",n);
 for(int i=0;i<n;i++){ int len=r()%18+1; std::string s;
   for(int k=0;k<len;k++){ int d = (r()%10<4)?6:(int)(r()%10); if(k==0&&d==0) d=6; s+=char('0'+d); }
   if(r()%50==0) s="0"; if(t==10&&i==0) s="1000000000000000000";
   printf("%s%c",s.c_str(),i+1==n?'\n':' '); } }
