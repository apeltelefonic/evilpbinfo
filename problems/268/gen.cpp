#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*761);
if(t==1){puts("4 5\n1 1 2\n2 1 3\n1 2 3\n2 1 3\n2 4 4");return 0;}
int n=t<4?8:t==8?1000:t==9?50000:200000,q=t<4?20:200000;if(t==4)n=1;
int pu=t<4?40:t==5?70:t==6?50:t==8?50:t==9?60:t==10?85:50;printf("%d %d\n",n,q);
for(int i=0;i<q-1;i++){if(t==7&&i<n-1){printf("1 %d %d\n",i+1,i+2);continue;}int o=(int)(r()%100)<pu?1:2;printf("%d %d %d\n",o,(int)(r()%n)+1,(int)(r()%n)+1);}printf("2 1 %d\n",n);}
