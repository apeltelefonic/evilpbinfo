#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){int t=atoi(v[1]);std::mt19937 r(t*4242);
if(t==1){printf("3\n1 20\n5 13\n14 16\n");return 0;}
if(t==2){printf("4\n1 1\n3 5\n3 4\n1000000 1000000\n");return 0;}
int q=t<5?100:100000;int M=t<5?100:(t<8?100000:1000000);printf("%d\n",q);
for(int i=0;i<q;i++){int a=r()%M+1,b=r()%M+1;if(a>b){int x=a;a=b;b=x;}if(t==10&&i%2)a=1,b=1000000;printf("%d %d\n",a,b);}}
