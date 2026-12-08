#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*151);
 if(t==1){puts("5\n1 2 3 4 10");return 0;}
 int T = t<4?30:1000; long long L = t<4?1000:(t<6?1000000:1000000000000LL); printf("%d\n",T);
 for(int i=0;i<T;i++){ long long n=r()%L+1; if(t>=8 && i%2){ long long k=r()%1400000+1; n=k*(k+1)/2 + (i%4==1?0:1); if(n>L) n=L; } if(t==10&&i==0) n=1000000000000LL;
   printf("%lld%c",n,i+1==T?'\n':' '); } }
