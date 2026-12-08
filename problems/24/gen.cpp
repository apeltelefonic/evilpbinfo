#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*167);
 if(t==1){puts("6\n6 1 66 6 -6 666\n4\n6 0 1000 -7");return 0;}
 int n = t<4?20:200000, q = t<4?20:200000; long long L = t<4?50:1000000000LL;
 auto g=[&]{ return (long long)(r()%(2*L+1))-L; };
 printf("%d\n",n); for(int i=0;i<n;i++){ long long x=g(); if(t==8) x=666; printf("%lld%c",x,i+1==n?'\n':' '); }
 printf("%d\n",q); for(int i=0;i<q;i++){ long long x=g(); if(t==8) x = (i%2)?665:666; printf("%lld%c",x,i+1==q?'\n':' '); } }
