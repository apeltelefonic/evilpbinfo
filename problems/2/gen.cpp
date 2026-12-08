#include <cstdio>
#include <random>
#include <cstdlib>
bool p(long long n){ if(n<2) return false; for(long long d=2;d*d<=n;d++) if(n%d==0) return false; return true; }
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*104729);
 if(t==1){puts("5\n1 2 666 13 97");return 0;}
 int T = t<4?20:1000; long long M = t<4?1000:2000000000LL;
 printf("%d\n",T);
 for(int i=0;i<T;i++){ long long n=r()%M+1; if(r()%2){ while(!p(n)) n--; if(n<1) n=2; }
   if(t>=6 && r()%3==0){ long long q=r()%40000+2; while(!p(q)) q++; long long q2=q; while(q2*q<=M && !p(q2)) q2++; n=q*q2>M?q*q:q*q2; if(n>M) n=q; }
   printf("%lld%c",n,i+1==T?'\n':' '); } }
