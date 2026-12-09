#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937_64 r(t*23);
if(t==1){printf("3\n2 10\n7 3\n0 0\n");return 0;}
if(t==2){printf("2\n0 5\n10 0\n");return 0;}
int n=t<5?10:100000;printf("%d\n",n);unsigned long long M=t<5?20:1000000000000000001ULL;
for(int i=0;i<n;i++)printf("%llu %llu\n",r()%M,r()%M);}
