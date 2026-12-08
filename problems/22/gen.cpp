#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*157);
 if(t==1){puts("7\n1 6 2 6 6 1 7");return 0;}
 if(t==2){puts("2\n5 9");return 0;}
 int n = t<4?15:100000; printf("%d\n",n);
 for(int i=0;i<n;i++){ long long x = (long long)(r()%(t<4?5:2000000001LL)) - (t<4?0:1000000000LL);
   if(t==5) x = i; if(t==6) x = (i%3==0)?7:3; if(t==7) x = 666;
   printf("%lld%c",x,i+1==n?'\n':' '); } }
