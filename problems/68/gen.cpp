#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937 r(t*666);
if(t==1){printf("3\n666\n700\n660\n");return 0;}
if(t==2){printf("5\n0\n1\n667\n672\n1000000000\n");return 0;}
int q=t<5?100:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long n=(t<7||i%2)?r()%700:r()%1000000001;printf("%lld\n",n);}}
