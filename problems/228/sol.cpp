#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>h(n+1,0);for(int i=0;i<n;i++)scanf("%lld",&h[i]);std::vector<int>st;long long best=0;
for(int i=0;i<=n;i++){while(!st.empty()&&h[st.back()]>=h[i]){long long H=h[st.back()];st.pop_back();int l=st.empty()?0:st.back()+1;long long a=H*(i-l);if(a>best)best=a;}st.push_back(i);}printf("%lld\n",best);}
