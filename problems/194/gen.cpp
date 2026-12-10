#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*313);
if(t==1){puts("2\n1 2\n2 3");return 0;}
if(t==2){puts("1\n1000 20");return 0;}
int n=t<5?5:100;printf("%d\n",n);
for(int i=0;i<n;i++){int a=t==9?1000:r()%1000+1,b=t==6?20:t>=7?i%20+1:r()%20+1;printf("%d %d\n",a,b);}}
