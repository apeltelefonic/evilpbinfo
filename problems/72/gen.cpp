#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*72);
 if(t==1){ printf("6\n12 18 30 42 66 666\n"); return 0; }
 if(t==2){ printf("1\n1000000000000000000\n"); return 0; }
 int n = t<5 ? 20 : 100000; unsigned long long base[]={0,0,0,7,1,666,36,1,1000000007ULL,123456789ULL,2};
 unsigned long long k=base[t], lim=1000000000000000000ULL/k; printf("%d\n",n);
 for(int i=0;i<n;i++){ unsigned long long x = k*(1+r()%(t<5?50:lim)); printf("%llu ",x); } printf("\n"); }
