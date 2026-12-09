#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937_64 r(t*99);
unsigned long long a[]={0,987654321ULL,0,7,10,99,1000000000000000000ULL,999999999999999999ULL};
unsigned long long n=t<=7?a[t]:r()%1000000000000000001ULL;printf("%llu\n",n);}
