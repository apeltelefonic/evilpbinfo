#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*829);
if(t==1){puts("3\n1 10\n10 20\n2 2");return 0;}
int q=t<4?50:100000;int M=t<4?100:t<6?100000:10000000;printf("%d\n",q);
for(int i=0;i<q;i++){int a=r()%M+1,b=r()%M+1;if(a>b)swap(a,b);if(t==9){a=1;b=10000000;}if(t==10){a=b=r()%M+1;}printf("%d %d\n",a,b);}}
