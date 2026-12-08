#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*109);
 if(t==1){puts("4\n2024 1900 2000 2026");return 0;}
 int T = t<4?20:1000; printf("%d\n",T);
 for(int i=0;i<T;i++){ long long y; int k=r()%5;
   if(k==0) y=(r()%2500000+1)*400; else if(k==1) y=(r()%10000000+1)*100; else if(k==2) y=(r()%250000000+1)*4; else y=r()%1000000000+1;
   if(t<4) y=1800+r()%400; printf("%lld%c",y,i+1==T?'\n':' '); } }
