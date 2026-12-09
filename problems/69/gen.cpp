#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937_64 r(t*17);
unsigned long long A[]={0,2,0,0,1000000007ULL,5},B[]={0,10,0,5,3,0};
if(t<=5){printf("%llu %llu\n",A[t],B[t]);return 0;}
unsigned long long M=1000000000000000001ULL;if(t==10)printf("1000000000000000000 1000000000000000000\n");else printf("%llu %llu\n",r()%M,r()%M);}
