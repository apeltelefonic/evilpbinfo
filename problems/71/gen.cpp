#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937_64 r(t*13);
if(t==1){printf("4\n1\n4\n7\n10\n");return 0;}
if(t==2){printf("3\n2\n3\n1000000000000000000\n");return 0;}
int q=t<5?50:1000;printf("%d\n",q);unsigned long long M=t<5?60:1000000000000000000ULL;
for(int i=0;i<q;i++)printf("%llu\n",r()%M+1);}
